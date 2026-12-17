#!/bin/sh
# Device and browser matrix against the running stack (docker compose up -d --build). Screenshots land in tests/shots/devices/.
cd "$(dirname "$0")/.." || exit 1
mkdir -p tests/shots/devices
MSYS_NO_PATHCONV=1 docker run --rm --add-host=host.docker.internal:host-gateway \
  -v "$PWD/tests/devices-test.mjs":/work/devices-test.mjs:ro -v "$PWD/tests/shots":/shots -w /work \
  mcr.microsoft.com/playwright:v1.65.1-noble sh -c 'npm i --no-save --no-audit --no-fund playwright@1.65.1 >/dev/null 2>&1; node devices-test.mjs'
