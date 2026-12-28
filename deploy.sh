#!/usr/bin/env bash
# Build the site and publish it to the folder Nginx serves.
# Run on the VPS as the "deploy" user; GitHub Actions calls it on every
# push to main (.github/workflows/deploy.yml). Safe to run by hand too.
set -euo pipefail

# Everything sits in one function so bash reads the whole script before
# running it: the git reset below may replace this very file.
main() {
  WEB_ROOT="${WEB_ROOT:-/var/www/ais}"
  BRANCH="${BRANCH:-main}"

  cd "$(dirname "$0")"

  # One deploy at a time, even if two pushes land close together.
  exec 9>"/tmp/ais-deploy.lock"
  flock 9

  echo "→ Pulling $BRANCH"
  git fetch --quiet origin "$BRANCH"
  git reset --hard --quiet "origin/$BRANCH"

  echo "→ Installing dependencies"
  npm ci --no-audit --no-fund --loglevel=error

  echo "→ Building"
  # Keep Node's memory in check on a 1 GB server (swap covers the rest).
  NODE_OPTIONS="--max-old-space-size=512" npm run build

  echo "→ Publishing to $WEB_ROOT"
  # Assets first, so the new index.html never points at files not yet there;
  # old assets are removed last.
  rsync -a dist/assets/ "$WEB_ROOT/assets/"
  rsync -a --exclude assets dist/ "$WEB_ROOT/"
  rsync -a --delete dist/assets/ "$WEB_ROOT/assets/"

  echo "✓ Deployed $(git rev-parse --short HEAD) at $(date '+%Y-%m-%d %H:%M:%S')"
}

main "$@"
