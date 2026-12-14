[Summary](#summary)[What is rclone](#what)[Architecture](#arch)[Auth & OAuth](#auth)[Upload flow](#upload)[Config & secrets](#config)[Commands](#cmds)[Our project](#project)[Production](#prod)[Cheat sheet](#cheat)

HandbookRE CRM backups

# Rclone Handbook: Postgres → Google Drive

A knowledge-transfer guide: how rclone works internally, how it authenticates with Google, how data reaches Drive, and how to use it safely in our Docker backup setup.

## 1. Summary (explain it in 2 minutes)

- **What:** rclone is a CLI, “rsync for cloud storage”. It runs, finishes and exits. It is not a storage server and keeps no copy of your files.
- **Why:** one interface for 70+ providers. It already implements OAuth, resumable uploads, retries, rate-limit backoff and checksum verification.
- **Auth:** you approve access once in a browser. Rclone receives a short-lived *access token* (about 1 hour) and a long-lived *refresh token*. It never sees your Google password.
- **Transfer:** files are streamed in chunks over HTTPS (TLS). Rclone then verifies size and MD5 against what Google reports.
- **Credentials:** stored in `rclone.conf`, in **plaintext** by default. Protect the file like a password.
- **For us:** a backup step in `/opt/backup-system` uploads the dump, verifies it, then deletes the local copy. Nothing on Drive is ever deleted automatically.

**One-liner:** rclone uses OAuth tokens to securely stream files to Drive over HTTPS, retrying on failure. Protect `rclone.conf`, limit the scope, and test restores.

## 2. What rclone is

It is primarily a **command-line tool**. Optional modes exist: `rclone mount` (FUSE filesystem), `rclone serve` (HTTP/WebDAV/SFTP), `rclone rcd` (remote-control daemon) and `librclone` (embeddable library).

**Raw Drive API**\
You implement OAuth, token refresh, resumable sessions, retries, folder-ID lookup and checksum checks yourself. It is Drive-only.

**Rclone**\
All of that is built in. Your script says `rclone copy`, and moving to S3 later only changes the remote name.

## 3. Architecture

Each backend implements a common `Fs`/`Object` interface, so the sync engine never knows whether it is talking to Drive, S3 or local disk.

| Component | Role |
| --- | --- |
| Local filesystem | Source of backup files, read by the `local` backend |
| Rclone process | Sync engine plus backends; short-lived |
| `rclone.conf` | Named remotes: type, client ID/secret, token |
| `drive` backend | Translates list/put/delete into Drive API v3 calls |
| Auth layer | Attaches the bearer token to every request and refreshes it |
| Google Drive API | Authorizes, stores bytes, assigns file IDs, computes MD5 |

### Diagram A: high-level architecture

```mermaid
flowchart LR
  subgraph Host["Server / Docker host"]
    APP["App / DB"] --> FS["Local filesystem: backups"]
    CONF["rclone.conf: client id, secret, token"]
    subgraph R["Rclone process"]
      ENG["Sync engine"] --> LB["local backend"]
      ENG --> DB["drive backend"]
      DB --> AUTH["OAuth2 layer"]
    end
    FS --> LB
    CONF --> AUTH
  end
  AUTH -- "HTTPS/TLS + Bearer token" --> API["Google Drive API v3"]
  AUTH -. "refresh token" .-> OA["Google OAuth endpoint"]
  API --> ST[("Google storage, encrypted at rest")]
```

**Flow:** the app writes a file; rclone starts and reads the config; the engine lists source and destination; the auth layer attaches a valid token; requests go over TLS; Google authorizes, stores and replies; rclone exits.

## 4. Authentication & security

| Concept | Meaning | In our setup |
| --- | --- | --- |
| Authentication | Proving who you are | One-time Google login in a browser |
| Authorization | What the caller may do | The OAuth **scope** |
| Encryption in transit | Protecting data on the wire | TLS 1.2+ to Google |
| Encryption at rest | Protecting stored data | Google’s disks; optionally rclone `crypt` |

### Diagram B: OAuth 2.0 flow

```mermaid
sequenceDiagram
  participant U as You (browser)
  participant R as Rclone
  participant G as Google Accounts
  participant T as Token endpoint
  participant D as Drive API
  R->>R: Start local server 127.0.0.1:53682
  R->>U: Open consent URL (client_id, scope, offline)
  U->>G: Log in and approve
  G-->>U: Redirect with auth code
  U->>R: Deliver code
  R->>T: Exchange code + client_secret
  T-->>R: access_token (1h) + refresh_token
  R->>R: Save token to rclone.conf
  loop every API call
    R->>D: Bearer access_token
    alt token expired
      R->>T: refresh_token grant
      T-->>R: new access_token
      R->>R: Update token in rclone.conf
    end
  end
```

**Flow:** the first six steps happen once. After that only the loop runs, and refreshing writes the new token back to `rclone.conf`, so the file must be writable.

**Headless server?** Run `rclone authorize "drive"` on your laptop and paste the resulting token JSON into the server’s config.

### Scope choice

- `drive.file`: only files created by this rclone app. **Best for backups**, since a leaked token cannot read other documents.
- `drive`: full account access. Avoid.
- `drive.readonly`: restore-only hosts.

**If the config or token leaks:** the attacker can call Drive as you, within the scope, with no password or MFA. Revoke at `myaccount.google.com/permissions`, rotate the client secret in Google Cloud Console, then re-authorize.

**Two classic outages:** (1) an OAuth app left in “Testing” status gets refresh tokens that expire after 7 days, so publish to “In production”; (2) the shared default rclone client ID gets throttled, so create your own.

## 5. Upload lifecycle

1. **Identify local files:** walk the path, collecting name, size and modtime.
2. **Resolve destination:** Drive has no real paths, so each name is mapped to a folder ID. Missing folders are created.
3. **Compare:** size and modtime by default (`--checksum` for MD5). Identical files are skipped.
4. **Authenticate:** load the token and refresh if it is near expiry.
5. **Send:** files under `--drive-upload-cutoff` (8 MiB) go in one request. Larger files use a resumable session with chunks of `--drive-chunk-size` (8 MiB default).
6. **Verify:** Google returns size and `md5Checksum`; rclone compares them and treats a mismatch as a failure.

### Diagram C: upload sequence

```mermaid
sequenceDiagram
  participant R as Rclone
  participant L as Local FS
  participant O as OAuth
  participant D as Drive API
  R->>L: List source (size, modtime)
  R->>D: files.list, resolve folder IDs
  D-->>R: Folder metadata
  alt token expired
    R->>O: refresh grant
    O-->>R: new access token
  end
  alt small file
    R->>D: single multipart POST
  else large file
    R->>D: initiate resumable session
    D-->>R: session URI
    loop each chunk
      R->>L: read chunk
      R->>D: PUT chunk + Content-Range
      D-->>R: 308 resume incomplete
    end
  end
  D-->>R: 200 file ID, size, md5
  R->>R: verify size and MD5, exit code 0
```

### Failure handling

| Situation | What happens |
| --- | --- |
| 5xx, timeout, rate limit | Low-level retry with exponential backoff (`--low-level-retries`, default 10) |
| File or run still fails | High-level retry (`--retries`, default 3) |
| Rclone process killed mid-upload | Next run restarts that file from the beginning; no partial file appears |
| Checksum mismatch | Counted as failure, retried |
| Memory use | About chunk-size × `--transfers` |

**Who does what:** rclone handles chunking, retries, backoff, verification and path-to-ID mapping. Google handles authorization, file IDs, assembling chunks, MD5, quota, replication and encryption at rest.

## 6. Configuration & credentials

Find the file with `rclone config file`. The Linux default is `~/.config/rclone/rclone.conf`; override it with `--config` or `RCLONE_CONFIG`.

```
[gdrive]
type = drive
client_id = <your-id>.apps.googleusercontent.com
client_secret = <your-client-secret>
scope = drive.file
token = {"access_token":"ya29...","refresh_token":"1//0g...","expiry":"..."}
root_folder_id = <optional-folder-id>
```

| Field | Meaning |
| --- | --- |
| `[gdrive]` | Remote name used as `gdrive:path` |
| `client_id/secret` | Identify your OAuth *application*, not you |
| `scope` | Authorization level |
| `token` | Access and refresh tokens. **The sensitive part.** |
| `root_folder_id` | Pins the remote to one folder |

### Is it encrypted?

**Not by default.** Config encryption (`rclone config encryption set`) protects a *stolen copy* of the file (leaked backup, git commit, image layer). It does **not** protect a compromised running host, because the password must be available at runtime.

### Ways to supply the config in Docker/Linux

- `chmod 600`, owned by the user that runs the job.
- Mount from a protected volume or Docker secret. Secrets are read-only, but rclone writes refreshed tokens back, so use a writable volume or copy the secret to tmpfs at start.
- Environment variables (`RCLONE_CONFIG_GDRIVE_TOKEN=...`) work, but show up in `docker inspect` and process environments.
- Never bake the config into an image or commit it to git.

## 7. Commands

| Command | Behavior | Deletes? |
| --- | --- | --- |
| `copy` | Copies new/changed files, skips identical | Never |
| `sync` | Makes destination identical to source | **Yes, extras at destination** |
| `move` | Copy, then delete source after verified upload | Source |
| `copyto` | Copy one file to an exact destination file name | Never |
| `delete` | Removes files, leaves empty directories | Yes |
| `ls` | Lists files recursively | No |

- Drive is ID-based, so paths are an illusion built by walking names to IDs. Duplicate names in a folder are allowed (`rclone dedupe`).
- Deleted files go to Drive Trash and still count against quota until `rclone cleanup`.
- **No local staging:** rclone streams chunks straight to Drive. You can even pipe: `pg_dump db | gzip | rclone rcat gdrive:backups/db.sql.gz`.
- Use `--dry-run` whenever you try a new command.

## 8. Applying it to our project

**Known context**

- Compose stack: `pgdb` (postgres:16, container `postgres_db`), `re_crm_backend`, `re_crm_frontend` on `app-network`.
- Backup script lives in `/opt/backup-system` (config in `config/backup.conf`); it dumps plain SQL into a `tar.gz` with a sha256 file.
- **Decisions made:** mail sending removed; **no deletion of backups on Drive**; local copy deleted right after a *verified* upload; `RETENTION_DAYS` only cleans local leftovers.

### Diagram D: our backup architecture

```mermaid
flowchart TB
  subgraph Host["Docker host"]
    subgraph Net["app-network"]
      PG[("postgres_db")]
      BE["re_crm_backend"]
      FE["re_crm_frontend"]
    end
    subgraph BK["/opt/backup-system"]
      DUMP["dump to tar.gz + sha256"] --> UP["rclone copy to Drive"]
      UP --> CHK{"Upload verified?"}
      CHK -- yes --> DEL["delete local copy"]
      CHK -- no --> KEEP["keep local copy, log failure"]
    end
    PG -- "SQL" --> DUMP
    SEC["rclone.conf chmod 600"] --> UP
  end
  UP -- "HTTPS/TLS" --> GD["Google Drive folder"]
```

**Flow:**

1. The script dumps the database and writes the archive plus its sha256 file.
2. Rclone reads the protected config and uploads the archive over TLS.
3. If rclone exits with `0` (size and MD5 matched), the local copy is deleted.
4. If it fails, the local copy stays so no backup is lost, and the failure is logged.
5. Nothing on Drive is touched afterwards: retention on Drive is a manual decision.

### Pattern for the script’s upload step

Illustrative only. Adapt names and variables to your script.

```
if rclone copy "$ARCHIVE" "gdrive:re-crm-backups" \
     --checksum --retries 3 --low-level-retries 10 \
     --log-file "$LOG_DIR/rclone.log" -v
then
  rm -f "$ARCHIVE"          # local copy only after rclone exits 0
else
  echo "Upload failed, keeping $ARCHIVE" >> "$LOG_DIR/backup.log"
fi
```

Because rclone verifies size and MD5 after upload, an exit code of `0` is a reasonable “verified” signal. For extra assurance, run `rclone check` against the folder before deleting.

**Watch-outs for our setup:** never use `sync` here; with Drive deletions off, `copy` is the right verb. Without mail alerts, make sure failures surface some other way (log monitoring or a healthchecks.io ping) so a missed backup is noticed. If cron runs the script, confirm it uses the same user and `RCLONE_CONFIG` path as the one that authorized the remote.

## 9. Production practices

**Credentials**

- Scope `drive.file` + `root_folder_id`
- Dedicated Google account for backups
- Own client ID, app “In production”

**Reliability**

- Check exit codes
- Tune `--retries`, `--tpslimit`, `--bwlimit`
- Drive caps uploads at about 750 GB/day

**Monitoring**

- `--log-file`, `-v`, `--stats 1m`
- Dead-man’s-switch ping
- Periodic restore test

**Retention**

- Explicit: `rclone delete --min-age 30d`, then `cleanup`
- Never use `sync` for retention
- Second copy on another provider

**Optional encryption before upload:** wrap the remote with a `crypt` remote for zero-knowledge storage. Back up its password separately; losing it makes the backups unrecoverable.

### Common mistakes

| Mistake | Fix |
| --- | --- |
| Full `drive` scope | `drive.file` + `root_folder_id` |
| Config in image or git | Mount at runtime |
| World-readable config | `chmod 600` |
| OAuth app in Testing | Publish to production (tokens otherwise die after 7 days) |
| Shared default client ID | Create your own |
| Read-only config mount | Writable volume or tmpfs copy |
| Missing `ca-certificates` | Install; never use `--no-check-certificate` |
| Untested restores | Scheduled restore tests and `rclone check` |
| Trash fills quota | `rclone cleanup` |

## 10. Cheat sheet

```
rclone config                         # create/edit remotes
rclone config file                    # where is rclone.conf?
rclone authorize "drive"              # get a token on a machine with a browser
rclone lsd gdrive:                    # list top-level folders (test connection)
rclone ls gdrive:re-crm-backups       # list files
rclone copy FILE gdrive:DIR --dry-run # preview an upload
rclone copy FILE gdrive:DIR -v        # upload verbosely
rclone check SRC gdrive:DIR --one-way # verify files exist remotely with matching hashes
rclone delete gdrive:DIR --min-age 30d --dry-run   # preview retention (manual)
rclone cleanup gdrive:                # empty Drive trash
```

### You should now be able to explain

- What rclone is and how it differs from the raw Drive API.
- How OAuth tokens are obtained, used and refreshed.
- Where credentials live and how to protect them.
- How data reaches Drive, and how failures and retries behave.
- Why our design uses `copy`, a verified-upload gate, and no automatic Drive deletion.