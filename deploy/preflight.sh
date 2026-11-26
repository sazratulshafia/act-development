#!/usr/bin/env bash
# Read-only inventory. Does not install software, deploy or change DNS.
# Usage: bash deploy/preflight.sh [SSH_ALIAS]
set -euo pipefail
target="${1:-tanni-appu-server}"
if [[ "$target" == -* || "$target" =~ [[:space:]] ]]; then
  echo 'Use a single SSH alias, such as tanni-appu-server.' >&2
  exit 2
fi
ssh -o BatchMode=yes -o ConnectTimeout=15 -o StrictHostKeyChecking=yes "$target" 'sh -s' <<'REMOTE'
set -eu
printf 'Checked at: '; date -u +%FT%TZ
printf 'Account: '; id
printf 'OS: '; uname -srm
printf '\nHome filesystem (not the hosting plan quota):\n'; df -h "$HOME"
printf '\nHost memory (shared hosting may show the entire machine):\n'
if command -v free >/dev/null 2>&1; then free -m; fi
printf '\nAvailable commands:\n'
for tool in node npm docker psql pg_dump git curl; do
  command -v "$tool" || true
done
if command -v node >/dev/null 2>&1; then node --version; fi
printf '\nCgroup limits, if exposed:\n'
for path in /sys/fs/cgroup/memory.max /sys/fs/cgroup/cpu.max; do
  if [ -r "$path" ]; then printf '%s: ' "$path"; cat "$path"; fi
done
printf '\nDocker access:\n'
if command -v docker >/dev/null 2>&1 && docker info --format '{{.ServerVersion}}' 2>/dev/null && docker compose version; then
  printf '\nDocker and Compose available. Verify plan quota, free ports, DNS and a restored staging database before cutover.\n'
else
  printf '\nDocker/Compose unavailable to this account. The VPS stack cannot be deployed here as-is. Check hPanel Node.js Apps plus external PostgreSQL.\n' >&2
  exit 2
fi
REMOTE
