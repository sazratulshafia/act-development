#!/usr/bin/env bash
# Run LOCALLY from Git Bash. Ships the source to the Empire VPS and rebuilds there.
#   bash deploy/deploy.sh
# DNS: actdev.com.bd, www.actdev.com.bd, act.legacyscript.co → 91.98.166.101 (Cloudflare proxied).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
KEY="${EMPIRE_SSH_KEY:-/c/Code Projects/empire-ecosystem/the empire/ssh_backup_DO_NOT_SHARE/Empire_VIP_Private_Key}"
HOST="${HOST:-root@91.98.166.101}"
SSH=(ssh -i "$KEY" -o BatchMode=yes "$HOST")

"${SSH[@]}" 'mkdir -p /opt/act/src'

# Source only: no node_modules, build output, brochures or secrets.
tar --exclude=./node_modules --exclude=./.next --exclude=./.git --exclude='./.env*' \
  --exclude=./Asset --exclude=./tsconfig.tsbuildinfo --exclude=./next-env.d.ts \
  -czf - -C "$ROOT" . | "${SSH[@]}" 'find /opt/act/src -mindepth 1 -delete && tar xzf - -C /opt/act/src'

# Windows editors may save CRLF; bash on Linux needs LF.
"${SSH[@]}" "sed -i 's/\r\$//' /opt/act/src/deploy/server.sh && bash /opt/act/src/deploy/server.sh"
echo "deployed: https://actdev.com.bd (preview: https://act.legacyscript.co)"
