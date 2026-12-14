import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const URL_ATTRIBUTES = new Set([
  'href',
  'xlink:href',
  'src',
  'poster',
  'data',
  'action',
]);
const RAW_TEXT_TAGS = new Set(['script', 'textarea', 'title']);
const EXCLUDED_FILES = new Set(['index.html']);
const URI_SCHEME_RE = /^[a-zA-Z][a-zA-Z0-9+.-]*:/;

/**
 * Return true if a URL is relative to the current document directory
 * (and therefore shifts when moved into a `<name>/index.html` subdirectory).
 */
export function isRelativeUrl(rawUrl) {
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('#') || trimmed.startsWith('/')) return false;
  if (URI_SCHEME_RE.test(trimmed)) return false;
  return true;
}

/**
 * Prepend a relative directory prefix (e.g. `../`) to a relative URL,
 * normalizing a leading `./` away.
 */
export function prependPrefix(rawUrl, prefix) {
  const trimmed = rawUrl.trim();
  if (!isRelativeUrl(trimmed)) return rawUrl;

  const leadingWs = rawUrl.slice(0, rawUrl.length - rawUrl.trimStart().length);
  const trailingWs = rawUrl.slice(rawUrl.trimEnd().length);
  const normalized = trimmed.startsWith('./') ? trimmed.slice(2) : trimmed;
  return `${leadingWs}${prefix}${normalized}${trailingWs}`;
}

/**
 * Rewrite relative `url(...)` and `@import "..."` references inside CSS text,
 * ignoring CSS comments and unrelated string literals.
 */
export function rewriteCssUrls(css, prefix) {
  const tokenRe =
    /\/\*[\s\S]*?\*\/|@import\s+(?:"([^"]*)"|'([^']*)')|url\(\s*(?:"([^"]*)"|'([^']*)'|([^)\s"']+))\s*\)|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/gi;

  return css.replace(
    tokenRe,
    (match, impDq, impSq, urlDq, urlSq, urlUnquoted) => {
      if (impDq !== undefined) {
        return `@import "${prependPrefix(impDq, prefix)}"`;
      }
      if (impSq !== undefined) {
        return `@import '${prependPrefix(impSq, prefix)}'`;
      }
      if (urlDq !== undefined) {
        return `url("${prependPrefix(urlDq, prefix)}")`;
      }
      if (urlSq !== undefined) {
        return `url('${prependPrefix(urlSq, prefix)}')`;
      }
      if (urlUnquoted !== undefined) {
        return `url(${prependPrefix(urlUnquoted, prefix)})`;
      }
      return match;
    },
  );
}

/**
 * Rewrite each relative candidate URL in an HTML `srcset` attribute.
 */
export function rewriteSrcset(value, prefix) {
  let out = '';
  let i = 0;

  while (i < value.length) {
    while (i < value.length && (/\s/.test(value[i]) || value[i] === ',')) {
      out += value[i++];
    }
    if (i >= value.length) break;

    const isDataUri = value.slice(i, i + 5).toLowerCase() === 'data:';
    const urlStart = i;
    while (
      i < value.length &&
      !/\s/.test(value[i]) &&
      (isDataUri || value[i] !== ',')
    ) {
      i++;
    }
    const rawUrl = value.slice(urlStart, i);
    out += prependPrefix(rawUrl, prefix);

    const descStart = i;
    while (i < value.length && value[i] !== ',') {
      i++;
    }
    out += value.slice(descStart, i);
  }

  return out;
}

/**
 * Find the closing `>` index of an HTML tag starting at `startIndex`,
 * respecting quoted attribute values.
 */
function findTagEnd(html, startIndex) {
  let quote = null;
  for (let i = startIndex + 1; i < html.length; i++) {
    const ch = html[i];
    if (quote) {
      if (ch === quote) quote = null;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === '>') {
      return i;
    }
  }
  return -1;
}

/**
 * Rewrite URL-bearing attributes inside a single HTML opening tag string.
 */
function rewriteTagAttributes(tagText, prefix, onlyBaseTag = false) {
  const nameMatch = /^<([a-zA-Z][a-zA-Z0-9:-]*)/.exec(tagText);
  if (!nameMatch) return tagText;

  const tagName = nameMatch[1].toLowerCase();
  if (onlyBaseTag && tagName !== 'base') return tagText;

  const head = nameMatch[0];
  let suffix = '';
  let body = tagText.slice(head.length, -1);
  if (body.endsWith('/')) {
    suffix = '/';
    body = body.slice(0, -1);
  }

  const attrRe =
    /(\s+)([a-zA-Z_:][a-zA-Z0-9:._-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;

  let rewritten = '';
  let lastIndex = 0;
  let m;

  while ((m = attrRe.exec(body)) !== null) {
    rewritten += body.slice(lastIndex, m.index);
    lastIndex = attrRe.lastIndex;

    const [full, ws, attrName, dqVal, sqVal, uqVal] = m;
    const lowerAttr = attrName.toLowerCase();
    const hasValue =
      dqVal !== undefined || sqVal !== undefined || uqVal !== undefined;

    if (!hasValue) {
      rewritten += full;
      continue;
    }

    const quote = dqVal !== undefined ? '"' : sqVal !== undefined ? "'" : '';
    const rawVal = dqVal ?? sqVal ?? uqVal;
    let nextVal = rawVal;

    if (onlyBaseTag) {
      if (lowerAttr === 'href') nextVal = prependPrefix(rawVal, prefix);
    } else if (URL_ATTRIBUTES.has(lowerAttr)) {
      nextVal = prependPrefix(rawVal, prefix);
    } else if (lowerAttr === 'srcset') {
      nextVal = rewriteSrcset(rawVal, prefix);
    } else if (lowerAttr === 'style') {
      nextVal = rewriteCssUrls(rawVal, prefix);
    }

    if (nextVal === rawVal) {
      rewritten += full;
    } else {
      const eqPart = full.slice(ws.length + attrName.length, full.length - rawVal.length - quote.length * 2);
      rewritten += `${ws}${attrName}${eqPart}${quote}${nextVal}${quote}`;
    }
  }

  rewritten += body.slice(lastIndex);
  return `${head}${rewritten}${suffix}>`;
}

/**
 * Find the closing tag `</tagName>` starting from `fromIndex` (case-insensitive).
 */
function findClosingTag(html, tagName, fromIndex) {
  const closeRe = new RegExp(`</${tagName}\\b[^>]*>`, 'gi');
  closeRe.lastIndex = fromIndex;
  return closeRe.exec(html);
}

/**
 * Inspect whether the HTML contains a `<base href="...">` element outside
 * comments and raw-text elements. Returns `{ found, href }` if present.
 */
function inspectBaseHref(html) {
  let i = 0;
  while (i < html.length) {
    const lt = html.indexOf('<', i);
    if (lt === -1) break;

    if (html.startsWith('<!--', lt)) {
      const end = html.indexOf('-->', lt + 4);
      i = end === -1 ? html.length : end + 3;
      continue;
    }
    if (html[lt + 1] === '!' || html[lt + 1] === '?') {
      const end = html.indexOf('>', lt + 2);
      i = end === -1 ? html.length : end + 1;
      continue;
    }
    if (!/[a-zA-Z]/.test(html[lt + 1] || '')) {
      i = lt + 1;
      continue;
    }

    const gt = findTagEnd(html, lt);
    if (gt === -1) break;

    const tagText = html.slice(lt, gt + 1);
    const tagName = /^<([a-zA-Z][a-zA-Z0-9:-]*)/.exec(tagText)[1].toLowerCase();

    if (tagName === 'base') {
      const hrefMatch = /\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/i.exec(
        tagText,
      );
      if (hrefMatch) {
        return { found: true, href: hrefMatch[1] ?? hrefMatch[2] ?? hrefMatch[3] };
      }
    }

    i = gt + 1;
    if (tagName === 'style' || RAW_TEXT_TAGS.has(tagName)) {
      const close = findClosingTag(html, tagName, i);
      i = close ? close.index + close[0].length : html.length;
    }
  }
  return { found: false, href: '' };
}

/**
 * Rewrite relative resource URLs in standalone HTML so it continues working
 * when placed inside a subdirectory at relative depth `prefix` (e.g. `../`).
 */
export function rewriteHtml(html, prefix) {
  if (!prefix || prefix === './') return html;

  const baseInfo = inspectBaseHref(html);
  // If an absolute or root-relative <base href> is already defined, all relative
  // URLs resolve against it and must not be shifted.
  if (baseInfo.found && !isRelativeUrl(baseInfo.href)) {
    return html;
  }
  const onlyBaseTag = baseInfo.found;

  let out = '';
  let i = 0;

  while (i < html.length) {
    const lt = html.indexOf('<', i);
    if (lt === -1) {
      out += html.slice(i);
      break;
    }

    out += html.slice(i, lt);

    if (html.startsWith('<!--', lt)) {
      const end = html.indexOf('-->', lt + 4);
      const stop = end === -1 ? html.length : end + 3;
      out += html.slice(lt, stop);
      i = stop;
      continue;
    }

    if (html[lt + 1] === '!' || html[lt + 1] === '?') {
      const end = html.indexOf('>', lt + 2);
      const stop = end === -1 ? html.length : end + 1;
      out += html.slice(lt, stop);
      i = stop;
      continue;
    }

    if (!/[a-zA-Z]/.test(html[lt + 1] || '')) {
      out += '<';
      i = lt + 1;
      continue;
    }

    const gt = findTagEnd(html, lt);
    if (gt === -1) {
      out += html.slice(lt);
      break;
    }

    const tagText = html.slice(lt, gt + 1);
    const tagName = /^<([a-zA-Z][a-zA-Z0-9:-]*)/.exec(tagText)[1].toLowerCase();
    out += rewriteTagAttributes(tagText, prefix, onlyBaseTag);
    i = gt + 1;

    if (tagName === 'style' || RAW_TEXT_TAGS.has(tagName)) {
      const close = findClosingTag(html, tagName, i);
      if (!close) {
        const rest = html.slice(i);
        out += tagName === 'style' && !onlyBaseTag ? rewriteCssUrls(rest, prefix) : rest;
        break;
      }

      const inner = html.slice(i, close.index);
      out += tagName === 'style' && !onlyBaseTag ? rewriteCssUrls(inner, prefix) : inner;
      out += close[0];
      i = close.index + close[0].length;
    }
  }

  return out;
}

/**
 * Discover standalone `.html` artifact files in `sourceDir`, excluding `index.html`,
 * hidden dotfiles, and subdirectories.
 */
export function discoverHtmlArtifacts(sourceDir) {
  const entries = fs.readdirSync(sourceDir, { withFileTypes: true });
  return entries
    .filter((entry) => {
      if (!entry.isFile()) return false;
      const lower = entry.name.toLowerCase();
      if (entry.name.startsWith('.')) return false;
      if (!lower.endsWith('.html')) return false;
      if (EXCLUDED_FILES.has(lower)) return false;
      return true;
    })
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b));
}

/**
 * Compute the POSIX relative URL prefix from `fromDir` back to `toDir`.
 */
function computeRelativePrefix(fromDir, toDir) {
  const rel = path.relative(fromDir, toDir);
  if (!rel) return '';
  const posix = rel.split(path.sep).join('/');
  return posix.endsWith('/') ? posix : `${posix}/`;
}

/**
 * Load optional custom filename-to-slug route overrides from `routes.json`.
 */
export function loadRouteOverrides(sourceDir, configPath) {
  const resolvedConfig = configPath
    ? path.resolve(configPath)
    : path.join(sourceDir, 'routes.json');

  if (!fs.existsSync(resolvedConfig)) return {};

  const parsed = JSON.parse(fs.readFileSync(resolvedConfig, 'utf8'));
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error(`Invalid route config in "${resolvedConfig}": expected a JSON object.`);
  }
  return parsed;
}

/**
 * Normalize and validate a route slug so it stays within `outputDir`.
 */
function resolveRouteTarget(outputDir, rawSlug) {
  const cleaned = String(rawSlug).trim().replace(/^\/+|\/+$/g, '');
  if (!cleaned) {
    throw new Error(`Invalid empty route slug: "${rawSlug}"`);
  }
  const targetDir = path.resolve(outputDir, cleaned);
  const rel = path.relative(outputDir, targetDir);
  if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) {
    throw new Error(`Route slug "${rawSlug}" resolves outside output directory.`);
  }
  return { slug: rel.split(path.sep).join('/'), targetDir };
}

/**
 * Generate `<slug>/index.html` routes for every standalone `.html` artifact
 * discovered in `sourceDir`, preserving original files and rewriting relative
 * asset paths for the generated directory depth.
 */
export function generateRoutes({
  sourceDir = process.cwd(),
  outputDir = sourceDir,
  configPath = '',
  dryRun = false,
} = {}) {
  const resolvedSource = path.resolve(sourceDir);
  const resolvedOutput = path.resolve(outputDir);
  const overrides = loadRouteOverrides(resolvedSource, configPath);
  const files = discoverHtmlArtifacts(resolvedSource);
  const seenTargets = new Map();
  const results = [];

  for (const fileName of files) {
    const rawSlug =
      Object.prototype.hasOwnProperty.call(overrides, fileName)
        ? overrides[fileName]
        : fileName.slice(0, -'.html'.length);
    const { slug, targetDir } = resolveRouteTarget(resolvedOutput, rawSlug);

    if (seenTargets.has(targetDir)) {
      throw new Error(
        `Duplicate route target "/${slug}/" for "${fileName}" and "${seenTargets.get(targetDir)}".`,
      );
    }
    seenTargets.set(targetDir, fileName);

    const sourcePath = path.join(resolvedSource, fileName);
    const targetPath = path.join(targetDir, 'index.html');

    if (fs.existsSync(targetDir) && !fs.statSync(targetDir).isDirectory()) {
      throw new Error(
        `Cannot create route directory "${targetDir}": a non-directory file exists at that path.`,
      );
    }

    const prefix = computeRelativePrefix(targetDir, resolvedSource);
    const originalHtml = fs.readFileSync(sourcePath, 'utf8');
    const routedHtml = rewriteHtml(originalHtml, prefix);

    const existed = fs.existsSync(targetPath);
    const previous = existed ? fs.readFileSync(targetPath, 'utf8') : null;
    const status = !existed
      ? 'created'
      : previous === routedHtml
        ? 'unchanged'
        : 'updated';

    if (!dryRun && status !== 'unchanged') {
      fs.mkdirSync(targetDir, { recursive: true });
      fs.writeFileSync(targetPath, routedHtml, 'utf8');
    }

    results.push({ sourcePath, targetPath, slug, status });
  }

  return results;
}

function parseCliArgs(argv) {
  const options = {
    sourceDir: process.env.ARTIFACTS_SOURCE_DIR || process.cwd(),
    outputDir: process.env.ARTIFACTS_OUTPUT_DIR || '',
    configPath: '',
    dryRun: false,
    help: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      options.help = true;
    } else if (arg === '--dry-run') {
      options.dryRun = true;
    } else if (arg === '--source' || arg === '-s') {
      if (i + 1 >= argv.length) throw new Error(`Missing value for ${arg}`);
      options.sourceDir = argv[++i];
    } else if (arg === '--out' || arg === '-o') {
      if (i + 1 >= argv.length) throw new Error(`Missing value for ${arg}`);
      options.outputDir = argv[++i];
    } else if (arg === '--config' || arg === '-c') {
      if (i + 1 >= argv.length) throw new Error(`Missing value for ${arg}`);
      options.configPath = argv[++i];
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  if (!options.sourceDir) {
    throw new Error('Missing value for --source');
  }
  if (!options.outputDir) {
    options.outputDir = options.sourceDir;
  }
  return options;
}

function main() {
  const options = parseCliArgs(process.argv.slice(2));
  if (options.help) {
    console.log(
      'Usage: node scripts/generate-routes.mjs [--source <dir>] [--out <dir>] [--config <file>] [--dry-run]',
    );
    return;
  }

  const results = generateRoutes(options);
  if (results.length === 0) {
    console.log(`No standalone .html artifacts found in ${path.resolve(options.sourceDir)}`);
    return;
  }

  for (const r of results) {
    const relTarget = path.relative(process.cwd(), r.targetPath) || r.targetPath;
    console.log(`[${r.status}] ${relTarget}`);
  }
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
) {
  main();
}
