#!/usr/bin/env bash
# Local production path: install deps (if needed) → next build (if needed) → next start
# Run from repository root: ./scripts/moyu-web-prod-local.sh
# Env: MOYU_FORCE_BUILD=1 → always run `next build` before start

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
WEB="$ROOT/apps/web"

if [[ ! -f "$WEB/package.json" ]]; then
  echo "error: expected $WEB/package.json (run this from the repo that contains apps/web)" >&2
  exit 1
fi

cd "$WEB"

pick_pm() {
  if command -v pnpm >/dev/null 2>&1 && [[ -f pnpm-lock.yaml ]]; then
    echo pnpm
  elif command -v npm >/dev/null 2>&1; then
    echo npm
  else
    echo "error: need npm or pnpm" >&2
    exit 1
  fi
}

PM="$(pick_pm)"

if [[ ! -d node_modules ]]; then
  echo "[moyu] installing dependencies ($PM install)..."
  "$PM" install
fi

if [[ -n "${MOYU_FORCE_BUILD:-}" ]]; then
  echo "[moyu] MOYU_FORCE_BUILD set → cleaning .next and rebuilding..."
  rm -rf .next
fi

if [[ ! -f .next/BUILD_ID ]]; then
  echo "[moyu] no production build (.next/BUILD_ID missing) → $PM run build"
  "$PM" run build
else
  echo "[moyu] existing build found (.next/BUILD_ID) → skipping build (set MOYU_FORCE_BUILD=1 to rebuild)"
fi

echo "[moyu] starting Next.js ($PM run start). Default URL http://127.0.0.1:3000 — stop with Ctrl+C"
exec "$PM" run start
