#!/bin/sh
# Real-browser test against the running stack (docker compose up -d --build). Screenshots land in tests/shots/.
cd "$(dirname "$0")/.." || exit 1
mkdir -p tests/shots
MSYS_NO_PATHCONV=1 docker run --rm --add-host=host.docker.internal:host-gateway \
  -v "$PWD/tests/browser-test.mjs":/work/browser-test.mjs:ro -v "$PWD/tests/shots":/shots -w /work \
  mcr.microsoft.com/playwright:v1.65.1-noble sh -c 'npm i --no-save --no-audit --no-fund playwright@1.65.1 >/dev/null 2>&1; node browser-test.mjs'
