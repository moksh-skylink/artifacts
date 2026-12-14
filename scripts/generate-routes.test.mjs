import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {
  discoverHtmlArtifacts,
  generateRoutes,
  isRelativeUrl,
  rewriteCssUrls,
  rewriteHtml,
  rewriteSrcset,
} from './generate-routes.mjs';

async function withTempDir(fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gh-pages-routes-'));
  try {
    return await fn(dir);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

test('isRelativeUrl distinguishes relative paths from anchors, root paths, and schemes', () => {
  assert.equal(isRelativeUrl('styles.css'), true);
  assert.equal(isRelativeUrl('./assets/app.js'), true);
  assert.equal(isRelativeUrl('../shared/base.css'), true);
  assert.equal(isRelativeUrl('report.html#summary'), true);

  assert.equal(isRelativeUrl(''), false);
  assert.equal(isRelativeUrl('   '), false);
  assert.equal(isRelativeUrl('#summary'), false);
  assert.equal(isRelativeUrl('/_runtime/mermaid.js'), false);
  assert.equal(isRelativeUrl('//cdn.example.com/lib.js'), false);
  assert.equal(isRelativeUrl('https://example.com/a.css'), false);
  assert.equal(isRelativeUrl('http://example.com/a.css'), false);
  assert.equal(isRelativeUrl('data:image/png;base64,AAAA'), false);
  assert.equal(isRelativeUrl('mailto:test@example.com'), false);
  assert.equal(isRelativeUrl('javascript:void(0)'), false);
});

test('rewriteCssUrls rewrites relative url() and @import while ignoring comments and strings', () => {
  const css = `
    /* url("ignored.png") */
    @import "base.css";
    @import url('theme/dark.css');
    body {
      background: url(images/bg.png);
      mask: url(#clip);
      content: "url(not-a-url.png)";
      background-image: url("https://cdn.example.com/hero.jpg");
    }
  `;
  const rewritten = rewriteCssUrls(css, '../');
  assert.match(rewritten, /\/\* url\("ignored\.png"\) \*\//);
  assert.match(rewritten, /@import "\.\.\/base\.css";/);
  assert.match(rewritten, /@import url\('\.\.\/theme\/dark\.css'\);/);
  assert.match(rewritten, /background: url\(\.\.\/images\/bg\.png\);/);
  assert.match(rewritten, /mask: url\(#clip\);/);
  assert.match(rewritten, /content: "url\(not-a-url\.png\)";/);
  assert.match(rewritten, /url\("https:\/\/cdn\.example\.com\/hero\.jpg"\)/);
});

test('rewriteSrcset rewrites relative candidate URLs and preserves descriptors and data URIs', () => {
  const input =
    'images/small.png 480w, ./images/large.png 800w, https://cdn.example.com/x.png 1200w, data:image/png;base64,AA,BB 2x';
  const expected =
    '../images/small.png 480w, ../images/large.png 800w, https://cdn.example.com/x.png 1200w, data:image/png;base64,AA,BB 2x';
  assert.equal(rewriteSrcset(input, '../'), expected);
});

test('rewriteHtml rewrites relative assets without touching #anchors, /root paths, or <script> code', () => {
  const html = `<!DOCTYPE html>
<html>
<head>
  <link rel="stylesheet" href="styles.css">
  <link rel="icon" href="./favicon.ico">
  <style>
    @font-face { src: url('fonts/inter.woff2'); }
  </style>
</head>
<body>
  <nav><a href="#summary">Summary</a> <a href="dashboard.html">Dashboard</a></nav>
  <img src="images/chart.png" srcset="images/chart.png 1x, images/chart@2x.png 2x">
  <div style="background: url(images/pattern.svg)"></div>
  <svg><image xlink:href="images/icon.svg" /><use href="#icon" /></svg>
  <script src="js/app.js"></script>
  <script src="/_runtime/mermaid.js"></script>
  <script>
    const sample = '<img src="should-not-change.png">';
  </script>
</body>
</html>`;

  const out = rewriteHtml(html, '../');
  assert.match(out, /href="\.\.\/styles\.css"/);
  assert.match(out, /href="\.\.\/favicon\.ico"/);
  assert.match(out, /url\('\.\.\/fonts\/inter\.woff2'\)/);
  assert.match(out, /href="#summary"/);
  assert.match(out, /href="\.\.\/dashboard\.html"/);
  assert.match(out, /src="\.\.\/images\/chart\.png"/);
  assert.match(out, /srcset="\.\.\/images\/chart\.png 1x, \.\.\/images\/chart@2x\.png 2x"/);
  assert.match(out, /url\(\.\.\/images\/pattern\.svg\)/);
  assert.match(out, /xlink:href="\.\.\/images\/icon\.svg"/);
  assert.match(out, /<use href="#icon" \/>/);
  assert.match(out, /src="\.\.\/js\/app\.js"/);
  assert.match(out, /src="\/_runtime\/mermaid\.js"/);
  assert.match(out, /const sample = '<img src="should-not-change\.png">';/);
});

test('rewriteHtml respects existing <base href>', () => {
  const absBase = '<html><head><base href="https://cdn.example.com/"></head><body><img src="a.png"></body></html>';
  assert.equal(rewriteHtml(absBase, '../'), absBase);

  const relBase = '<html><head><base href="sub/"></head><body><img src="a.png"></body></html>';
  assert.equal(
    rewriteHtml(relBase, '../'),
    '<html><head><base href="../sub/"></head><body><img src="a.png"></body></html>',
  );
});

test('generateRoutes supports custom route overrides in routes.json including nested paths', async () => {
  await withTempDir(async (dir) => {
    fs.writeFileSync(
      path.join(dir, 'Long Document Name.html'),
      '<html><head><link rel="stylesheet" href="style.css"></head><body>Doc</body></html>',
    );
    fs.writeFileSync(
      path.join(dir, 'nested.html'),
      '<html><head><script src="app.js"></script></head><body>Nested</body></html>',
    );
    fs.writeFileSync(
      path.join(dir, 'routes.json'),
      JSON.stringify({
        'Long Document Name.html': '/rclone/',
        'nested.html': 'guides/nested',
      }),
    );

    const results = generateRoutes({ sourceDir: dir });
    assert.deepEqual(
      results.map((r) => [r.slug, r.status]),
      [
        ['rclone', 'created'],
        ['guides/nested', 'created'],
      ],
    );

    assert.equal(fs.existsSync(path.join(dir, 'Long Document Name')), false);
    assert.match(
      fs.readFileSync(path.join(dir, 'rclone', 'index.html'), 'utf8'),
      /href="\.\.\/style\.css"/,
    );
    assert.match(
      fs.readFileSync(path.join(dir, 'guides', 'nested', 'index.html'), 'utf8'),
      /src="\.\.\/\.\.\/app\.js"/,
    );
  });
});

test('generateRoutes rejects duplicate target routes in routes.json', async () => {
  await withTempDir(async (dir) => {
    fs.writeFileSync(path.join(dir, 'a.html'), '<html></html>');
    fs.writeFileSync(path.join(dir, 'b.html'), '<html></html>');
    fs.writeFileSync(
      path.join(dir, 'routes.json'),
      JSON.stringify({ 'a.html': 'same', 'b.html': '/same/' }),
    );
    assert.throws(() => generateRoutes({ sourceDir: dir }), /Duplicate route target/);
  });
});

test('generateRoutes processes multiple artifacts, skips index.html, is repeatable, and serves clean URLs with working relative assets', async () => {
  await withTempDir(async (dir) => {
    fs.mkdirSync(path.join(dir, 'css'));
    fs.mkdirSync(path.join(dir, 'js'));
    fs.mkdirSync(path.join(dir, 'images'));
    fs.writeFileSync(path.join(dir, 'css', 'site.css'), 'body { color: #111; }');
    fs.writeFileSync(path.join(dir, 'js', 'widget.js'), 'window.ok = true;');
    fs.writeFileSync(path.join(dir, 'images', 'logo.svg'), '<svg></svg>');

    const indexHtml = '<html><body><h1>Home</h1></body></html>';
    const docHtml =
      '<html><head><link rel="stylesheet" href="css/site.css"></head><body><a href="#top">Top</a><img src="images/logo.svg"></body></html>';
    const dashboardHtml =
      '<html><head><script src="js/widget.js"></script></head><body><h1>Dashboard</h1></body></html>';
    const reportHtml =
      '<html><body style="background:url(images/logo.svg)"><h1>Report</h1></body></html>';

    fs.writeFileSync(path.join(dir, 'index.html'), indexHtml);
    fs.writeFileSync(path.join(dir, 'doc.html'), docHtml);
    fs.writeFileSync(path.join(dir, 'dashboard.html'), dashboardHtml);
    fs.writeFileSync(path.join(dir, 'report.html'), reportHtml);

    // First run
    const run1 = generateRoutes({ sourceDir: dir });
    assert.deepEqual(
      run1.map((r) => [r.slug, r.status]),
      [
        ['dashboard', 'created'],
        ['doc', 'created'],
        ['report', 'created'],
      ],
    );

    // Originals preserved untouched
    assert.equal(fs.readFileSync(path.join(dir, 'index.html'), 'utf8'), indexHtml);
    assert.equal(fs.readFileSync(path.join(dir, 'doc.html'), 'utf8'), docHtml);
    assert.equal(fs.existsSync(path.join(dir, 'index')), false);

    // Second run is idempotent and does not nest directories
    const run2 = generateRoutes({ sourceDir: dir });
    assert.deepEqual(
      run2.map((r) => [r.slug, r.status]),
      [
        ['dashboard', 'unchanged'],
        ['doc', 'unchanged'],
        ['report', 'unchanged'],
      ],
    );
    assert.equal(fs.existsSync(path.join(dir, 'doc', 'index')), false);
    assert.deepEqual(discoverHtmlArtifacts(dir), [
      'dashboard.html',
      'doc.html',
      'report.html',
    ]);

    // Verify clean URLs + resolved relative assets over a real HTTP server
    const server = http.createServer((req, res) => {
      const reqPath = decodeURIComponent(req.url.split('?')[0]);
      let filePath = path.join(dir, reqPath);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      }
      if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
        res.writeHead(404);
        res.end('Not Found');
        return;
      }
      res.writeHead(200);
      fs.createReadStream(filePath).pipe(res);
    });

    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    try {
      const { port } = server.address();
      const base = `http://127.0.0.1:${port}`;

      for (const [route, expectedAsset] of [
        ['/doc/', 'css/site.css'],
        ['/dashboard/', 'js/widget.js'],
        ['/report/', 'images/logo.svg'],
      ]) {
        const pageRes = await fetch(`${base}${route}`);
        assert.equal(pageRes.status, 200);
        const body = await pageRes.text();

        const assetUrl = new URL(`../${expectedAsset}`, `${base}${route}`).href;
        const assetRes = await fetch(assetUrl);
        assert.equal(assetRes.status, 200);
        assert.ok(body.includes(`../${expectedAsset}`));
      }
    } finally {
      server.close();
    }
  });
});
