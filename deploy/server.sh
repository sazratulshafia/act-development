#!/usr/bin/env bash
# Runs ON the VPS (called by deploy/deploy.sh). Builds and (re)starts the stack.
set -euo pipefail

ENV_FILE=/opt/act/act.env

# Secrets are generated here once and never leave the server.
if [ ! -f "$ENV_FILE" ]; then
  PG="$(openssl rand -hex 24)"
  umask 077
  cat >"$ENV_FILE" <<EOF
NODE_ENV=production
POSTGRES_PASSWORD=$PG
DATABASE_URL=postgres://act_user:$PG@db:5432/act_development
EOF
  echo "created $ENV_FILE"
fi

# Non-secret settings are owned by this script (upserted on every deploy).
set_env() {
  if grep -q "^$1=" "$ENV_FILE"; then sed -i "s|^$1=.*|$1=$2|" "$ENV_FILE"; else echo "$1=$2" >>"$ENV_FILE"; fi
}
set_env NEXT_PUBLIC_SITE_URL https://actdev.com.bd
set_env NEXT_PUBLIC_NOINDEX 0

# A fresh stamp changes the file, so Traefik reloads it and retries any pending certificate.
{
  echo "# deployed $(date -u +%FT%TZ)"
  cat /opt/act/src/deploy/act.yaml
} >/data/coolify/proxy/dynamic/act.yaml

cd /opt/act/src/deploy
compose=(docker compose -p act --env-file "$ENV_FILE" -f docker-compose.prod.yml)
"${compose[@]}" build web
"${compose[@]}" up -d db web

status=starting
for _ in $(seq 1 60); do
  status="$(docker inspect -f '{{.State.Health.Status}}' act-web 2>/dev/null || echo starting)"
  [ "$status" = healthy ] && break
  sleep 5
done
if [ "$status" != healthy ]; then
  docker logs --tail 80 act-web
  echo "act-web did not become healthy" >&2
  exit 1
fi

docker image prune -f >/dev/null
docker ps --filter name=act- --format 'table {{.Names}}\t{{.Status}}\t{{.Image}}'
