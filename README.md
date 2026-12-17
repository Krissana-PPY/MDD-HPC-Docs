# MDD HPC Docs

User guide for the KKU HPC cluster, in Thai (default) and English. A SvelteKit single-page app (nginx) in front of a small Fastify
backend that renders the Markdown in `content/`.

## Run

```sh
docker compose up -d --build      # then open http://127.0.0.1:8650
```

Real addresses go in a git-ignored `.env` next to `compose.yaml`:

```
PORTAL_URL=https://mdd-hpc.kku.ac.th
RSTUDIO_URL=https://...        # the default is a placeholder; set the real address before publishing
```

TLS is the job of the university reverse proxy; the stack listens on `127.0.0.1:8650` only.

## Edit content

- Pages are `content/th/<slug>.md` and `content/en/<slug>.md`; both languages must exist for every page.
- Every page must be listed in `content/nav.json` (the backend refuses to start with an unlisted file). Menu groups start folded.
- Tokens: `%SSH_HOST%`, `%PORTAL%`, `%PORTAL_HOST%`, `%RSTUDIO%`, `%RSTUDIO_HOST%`, `%REQUEST_ACCOUNT%`, `%REQUEST_MORE%`.
- Boxes: `:::note|tip|caution|danger|tryit Title` … `:::`; widgets: `::builder`, `::jobflow`, `::scratchflow`, `::jobstates`, `::arrayflow`, `::mpiflow`.
- A ```` ```bash lab ```` block is run by the lab test. Explain every line (inline `# comment`, or a table after the block). Never put a comment after `#!/bin/bash`.
- The ready-made AI prompt (`content/*/ai/prompt.md`) is public text: no private addresses, no secrets, no e-mail addresses. The text block must be identical in both languages.

## Test

| Command | What it checks |
|---|---|
| `sh tests/run-labs.sh` | Every `bash lab` block runs against Slurm stubs; `#!/bin/bash` scripts pass `bash -n` |
| backend `npx vitest run` (in `backend/`) | Pages render, links and anchors resolve, th/en pages match, nothing private in the content, AI prompt rules |
| frontend tests | Run during `docker compose build` |
| `sh tests/run-browser.sh` | Real browser (Playwright): every page in both languages, widgets, search, copy button, phone layout |
| `sh tests/run-devices.sh` | 14 device profiles × 2 languages × every page (slow, over 10 minutes) |

Screenshots from the browser tests land in `tests/shots/` (git-ignored).

## Production

`compose.prod.yaml` adds a TLS container (port 443, certificate and key in `TLS_DIR` as `cert.pem` and `key.pem`) in front of the stack:
GET/HEAD only, 20 requests/s per address on `/api/`, TLS 1.2/1.3. All containers run read-only with all capabilities dropped, memory and process limits.
The site sends a Content-Security-Policy and the usual security headers (`frontend/security-headers.conf`).

```sh
TLS_DIR=/path/to/certs SSH_HOST=... docker compose -f compose.yaml -f compose.prod.yaml up -d --build
```

Update: `git pull`, then run the same command again. Roll back: `git checkout <earlier commit>` and run it again.
