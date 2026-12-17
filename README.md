# MDD HPC Docs

The user guide of an HPC cluster (Slurm), as a website in Thai (default) and English: getting started, Slurm, software guides, data transfer, labs
you can copy and run, a job-script builder, a cheat sheet, troubleshooting, and a ready-made prompt for AI assistants. Light and dark mode, works on phones.

## Built with

| Part | Technology |
|---|---|
| Frontend | SvelteKit 3 (Svelte 5) as a static single-page app, built with Vite, served by nginx |
| Backend | Node.js 26, TypeScript, Fastify 5: renders the Markdown pages in `content/` (marked, highlight.js) and serves search |
| Content | Markdown files, `content/th/` and `content/en/`, menu in `content/nav.json` |
| Packaging | Docker Compose; containers are read-only with all capabilities dropped |
| Tests | Vitest (backend, frontend), Playwright (browser), a lab runner against Slurm stubs |

## Run

```sh
docker compose up -d --build      # then open http://127.0.0.1:8650
```

The addresses shown in the pages are settings, not text. Put your own in a git-ignored `.env` next to `compose.yaml`:

```
SSH_HOST=login.example.org          # the login node, shown in the ssh commands
PORTAL_URL=https://portal.example.org
RSTUDIO_URL=https://rstudio.example.org
```

For production with TLS on port 443, add the second file:

```sh
TLS_DIR=/path/to/certs docker compose -f compose.yaml -f compose.prod.yaml up -d --build
```

`TLS_DIR` holds `cert.pem` and `key.pem`.

## Write and change pages

- A page is `content/th/<slug>.md` plus `content/en/<slug>.md`, and must be listed in `content/nav.json`.
- Addresses in the text are tokens: `%SSH_HOST%`, `%PORTAL%`, `%PORTAL_HOST%`, `%RSTUDIO%`, `%RSTUDIO_HOST%`, `%REQUEST_ACCOUNT%`, `%REQUEST_MORE%`.
- Boxes: `:::note|tip|caution|danger|tryit Title` … `:::`. A ```` ```bash lab ```` block is run by the lab test.

## Test

```sh
sh tests/run-labs.sh       # every lab block against Slurm stubs
sh tests/run-browser.sh    # every page in both languages in a real browser
cd backend && npx vitest run
```

The frontend tests run during `docker compose build`.
