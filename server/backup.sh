#!/bin/sh
# Daily copy of the Supabase database, kept on our own server. Setup is in SETUP.md.
# Reads DATABASE_URL, and optionally ALERT_URL, from /root/trip-planner-backup.env (chmod 600).
set -eu
umask 077
. "${ENV_FILE:-/root/trip-planner-backup.env}"
export DATABASE_URL
folder=${BACKUP_DIR:-/root/trip-planner-backups}
file=$folder/trips-$(date +%Y-%m-%d).dump
mkdir -p "$folder"

failed() {
  rm -f "$file.part"
  echo "Trip Planner backup FAILED" >&2
  [ -z "${ALERT_URL:-}" ] || curl -fsS -m 20 -d "Trip Planner backup failed" "$ALERT_URL" >/dev/null || true
  exit 1
}

# The address is passed by name, so the password never shows in the process list on the server.
docker run --rm -e DATABASE_URL postgres:17 sh -c \
  'pg_dump "$DATABASE_URL" --format=custom --schema=public --schema=private --schema=auth' >"$file.part" || failed
# A cut-off file must not count as a backup.
docker run --rm -i postgres:17 pg_restore --list <"$file.part" | grep -q 'TABLE DATA public trips' || failed
mv "$file.part" "$file"

# Old copies go only after today's is safe.
find "$folder" -name 'trips-*.dump' -mtime +14 -delete
echo "Saved $file"
