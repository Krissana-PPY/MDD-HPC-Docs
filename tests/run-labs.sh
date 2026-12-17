#!/bin/sh
# Runs the lab test in a throwaway container (needs only Docker). From hpc-docs-v2/:  sh tests/run-labs.sh
cd "$(dirname "$0")/.." || exit 1
MSYS_NO_PATHCONV=1 docker run --rm -v "$PWD":/docs:ro python:3.12-alpine sh -c '
  apk add --no-cache bash git gcc musl-dev openjdk17-jdk >/dev/null &&
  cp -r /docs/tests/stubs /tmp/stubs && chmod +x /tmp/stubs/* &&
  DOCS_DIR=/docs/content STUBS_DIR=/tmp/stubs python3 /docs/tests/run_labs.py'
