#!/usr/bin/env bash
# ==============================================================================
# EU n8n Encrypted Daily Backup Script (PostgreSQL + Encryption Key + Config)
# ==============================================================================
# Creates a GPG-encrypted tarball containing:
#   1. PostgreSQL custom-format dump (`pg_dump -Fc`)
#   2. n8n encryption key bundle (required to decrypt credentials on restore!)
#   3. Stack configuration (`docker-compose.yml`, `Caddyfile`, `.env.sanitized`)
#   4. SHA-256 checksums (`SHA256SUMS`)
#
# Uploads off-site to:
#   - Hetzner Storage Box (EU Germany/Finland, rsync over SSH port 23)
#   - AND/OR EU S3-compatible bucket (Hetzner Object Storage fsn1 / AWS eu-central-1)
#
# RESTORE PROCEDURE (bare-metal DR test — run monthly!):
#   1. Decrypt archive:
#      gpg --decrypt n8n-backup-<client>-<ts>.tar.gz.gpg > restore.tar.gz
#      tar -xzf restore.tar.gz
#   2. Restore N8N_ENCRYPTION_KEY from `secrets/n8n_encryption_key.txt` into `.env`.
#   3. Start postgres only: `docker compose up -d postgres`
#   4. Restore DB:
#      docker compose exec -T postgres pg_restore --clean --if-exists \
#        -U "$POSTGRES_USER" -d "$POSTGRES_DB" < postgres.dump
#   5. Start full stack: `docker compose up -d`
# ==============================================================================

set -euo pipefail
umask 077

STACK_DIR="${STACK_DIR:-/opt/n8n-stack}"
ENV_FILE="${STACK_DIR}/.env"

log() {
  echo "[$(date -u '+%Y-%m-%dT%H:%M:%SZ')] [backup] $*"
}

die() {
  echo "[$(date -u '+%Y-%m-%dT%H:%M:%SZ')] [ERROR] $*" >&2
  exit 1
}

[[ -f "${ENV_FILE}" ]] || die "Environment file not found: ${ENV_FILE}"

# Safely load .env
set -a
# shellcheck disable=SC1090
source "${ENV_FILE}"
set +a

CLIENT_SLUG="${CLIENT_SLUG:-client}"
BACKUP_LOCAL_DIR="${BACKUP_LOCAL_DIR:-/var/backups/n8n}"
BACKUP_RETENTION_DAYS="${BACKUP_RETENTION_DAYS:-30}"
TIMESTAMP="$(date -u '+%Y%m%dT%H%M%SZ')"
ARCHIVE_BASENAME="n8n-backup-${CLIENT_SLUG}-${TIMESTAMP}"

mkdir -p "${BACKUP_LOCAL_DIR}"
WORK_DIR="$(mktemp -d "${TMPDIR:-/tmp}/n8n-backup.XXXXXX")"
cleanup() {
  rm -rf "${WORK_DIR}"
}
trap cleanup EXIT

STAGE_DIR="${WORK_DIR}/${ARCHIVE_BASENAME}"
mkdir -p "${STAGE_DIR}/secrets" "${STAGE_DIR}/config"

cd "${STACK_DIR}"

# ------------------------------------------------------------------------------
# 1. PostgreSQL Logical Dump (consistent snapshot, custom compressed format)
# ------------------------------------------------------------------------------
log "1/5 Running pg_dump for database '${POSTGRES_DB}'..."
docker compose exec -T postgres \
  pg_dump --format=custom --no-owner --no-acl -U "${POSTGRES_USER}" "${POSTGRES_DB}" \
  >"${STAGE_DIR}/postgres.dump"

DUMP_BYTES="$(stat -c%s "${STAGE_DIR}/postgres.dump" 2>/dev/null || wc -c <"${STAGE_DIR}/postgres.dump")"
[[ "${DUMP_BYTES}" -gt 1024 ]] || die "pg_dump output suspiciously small (${DUMP_BYTES} bytes); aborting."

# ------------------------------------------------------------------------------
# 2. Capture Critical n8n Encryption Key & Stack Metadata
# ------------------------------------------------------------------------------
log "2/5 Capturing N8N_ENCRYPTION_KEY & stack configuration..."
printf 'N8N_ENCRYPTION_KEY=%s\n' "${N8N_ENCRYPTION_KEY}" >"${STAGE_DIR}/secrets/n8n_encryption_key.txt"
chmod 600 "${STAGE_DIR}/secrets/n8n_encryption_key.txt"

cp "${STACK_DIR}/docker-compose.yml" "${STAGE_DIR}/config/docker-compose.yml"
cp "${STACK_DIR}/Caddyfile" "${STAGE_DIR}/config/Caddyfile"
# Save non-secret metadata snapshot for disaster recovery reference
grep -E '^(CLIENT_SLUG|N8N_HOST|ACME_EMAIL|N8N_VERSION|GENERIC_TIMEZONE|POSTGRES_DB|POSTGRES_USER|EXECUTIONS_DATA_)=' "${ENV_FILE}" \
  >"${STAGE_DIR}/config/env-metadata.txt" || true

# Export n8n container image version & UTC timestamp manifest
cat >"${STAGE_DIR}/manifest.json" <<EOF
{
  "client": "${CLIENT_SLUG}",
  "host": "${N8N_HOST}",
  "n8nVersion": "${N8N_VERSION:-unknown}",
  "timestampUtc": "${TIMESTAMP}",
  "postgresDb": "${POSTGRES_DB}",
  "dumpBytes": ${DUMP_BYTES}
}
EOF

# Generate SHA-256 integrity manifest
(
  cd "${STAGE_DIR}"
  sha256sum postgres.dump secrets/n8n_encryption_key.txt config/* manifest.json >SHA256SUMS
)

# ------------------------------------------------------------------------------
# 3. Tar + GPG AES-256 Encryption
# ------------------------------------------------------------------------------
log "3/5 Packaging and encrypting backup archive with GPG..."
TAR_PATH="${WORK_DIR}/${ARCHIVE_BASENAME}.tar.gz"
ENCRYPTED_PATH="${BACKUP_LOCAL_DIR}/${ARCHIVE_BASENAME}.tar.gz.gpg"

tar -C "${WORK_DIR}" -czf "${TAR_PATH}" "${ARCHIVE_BASENAME}"

if [[ -n "${BACKUP_GPG_RECIPIENT:-}" ]]; then
  gpg --batch --yes --trust-model always \
    --cipher-algo AES256 \
    --encrypt --recipient "${BACKUP_GPG_RECIPIENT}" \
    --output "${ENCRYPTED_PATH}" \
    "${TAR_PATH}"
elif [[ -n "${BACKUP_GPG_PASSPHRASE_FILE:-}" && -f "${BACKUP_GPG_PASSPHRASE_FILE}" ]]; then
  gpg --batch --yes --pinentry-mode loopback \
    --cipher-algo AES256 \
    --passphrase-file "${BACKUP_GPG_PASSPHRASE_FILE}" \
    --symmetric \
    --output "${ENCRYPTED_PATH}" \
    "${TAR_PATH}"
else
  die "Configure BACKUP_GPG_RECIPIENT or BACKUP_GPG_PASSPHRASE_FILE in .env — refusing unencrypted backup!"
fi

chmod 600 "${ENCRYPTED_PATH}"
sha256sum "${ENCRYPTED_PATH}" >"${ENCRYPTED_PATH}.sha256"
chmod 600 "${ENCRYPTED_PATH}.sha256"

FINAL_SIZE="$(du -h "${ENCRYPTED_PATH}" | awk '{print $1}')"
log "Encrypted archive created: ${ENCRYPTED_PATH} (${FINAL_SIZE})"

# ------------------------------------------------------------------------------
# 4. Off-Site Upload (Hetzner Storage Box and/or EU S3 Bucket)
# ------------------------------------------------------------------------------
UPLOADED_ANY=false

if [[ "${HETZNER_STORAGEBOX_ENABLED:-false}" == "true" ]]; then
  log "4a/5 Uploading encrypted backup to Hetzner Storage Box (${HETZNER_STORAGEBOX_HOST})..."
  SSH_OPTS=(-p "${HETZNER_STORAGEBOX_PORT:-23}" -i "${HETZNER_STORAGEBOX_SSH_KEY}" -o BatchMode=yes -o StrictHostKeyChecking=accept-new)
  REMOTE_TARGET="${HETZNER_STORAGEBOX_USER}@${HETZNER_STORAGEBOX_HOST}"
  REMOTE_PATH="${HETZNER_STORAGEBOX_PATH:-/backups/n8n}"

  # Ensure remote directory exists via SFTP batch
  sftp -P "${HETZNER_STORAGEBOX_PORT:-23}" -i "${HETZNER_STORAGEBOX_SSH_KEY}" -o BatchMode=yes -o StrictHostKeyChecking=accept-new "${REMOTE_TARGET}" <<SFTP_EOF >/dev/null || true
-mkdir ${REMOTE_PATH}
SFTP_EOF

  rsync -az --protect-args \
    -e "ssh ${SSH_OPTS[*]}" \
    "${ENCRYPTED_PATH}" "${ENCRYPTED_PATH}.sha256" \
    "${REMOTE_TARGET}:${REMOTE_PATH}/"

  UPLOADED_ANY=true
  log "Hetzner Storage Box upload succeeded."
fi

if [[ "${S3_BACKUP_ENABLED:-false}" == "true" ]]; then
  log "4b/5 Uploading encrypted backup to EU S3 bucket (${S3_BACKUP_BUCKET})..."
  S3_ARGS=()
  if [[ -n "${S3_ENDPOINT_URL:-}" ]]; then
    S3_ARGS+=(--endpoint-url "${S3_ENDPOINT_URL}")
  fi

  if command -v aws >/dev/null 2>&1; then
    aws "${S3_ARGS[@]}" s3 cp "${ENCRYPTED_PATH}" "${S3_BACKUP_BUCKET}/${CLIENT_SLUG}/$(basename "${ENCRYPTED_PATH}")"
    aws "${S3_ARGS[@]}" s3 cp "${ENCRYPTED_PATH}.sha256" "${S3_BACKUP_BUCKET}/${CLIENT_SLUG}/$(basename "${ENCRYPTED_PATH}.sha256")"
  elif command -v rclone >/dev/null 2>&1; then
    # Fallback when rclone is installed with an 'eu-s3' remote
    rclone copy "${ENCRYPTED_PATH}" "eu-s3:${S3_BACKUP_BUCKET#s3://}/${CLIENT_SLUG}/"
    rclone copy "${ENCRYPTED_PATH}.sha256" "eu-s3:${S3_BACKUP_BUCKET#s3://}/${CLIENT_SLUG}/"
  else
    die "S3_BACKUP_ENABLED=true but neither 'aws' nor 'rclone' CLI is installed."
  fi

  UPLOADED_ANY=true
  log "EU S3 upload succeeded."
fi

if [[ "${UPLOADED_ANY}" == "false" ]]; then
  log "NOTE: Both HETZNER_STORAGEBOX_ENABLED and S3_BACKUP_ENABLED are false — backup stored locally only."
fi

# ------------------------------------------------------------------------------
# 5. Enforce Local Retention Policy & Ping Monitoring Heartbeat
# ------------------------------------------------------------------------------
log "5/5 Pruning local backups older than ${BACKUP_RETENTION_DAYS} days..."
find "${BACKUP_LOCAL_DIR}" -maxdepth 1 -type f \( -name "n8n-backup-${CLIENT_SLUG}-*.gpg" -o -name "n8n-backup-${CLIENT_SLUG}-*.sha256" \) \
  -mtime "+${BACKUP_RETENTION_DAYS}" -delete

if [[ -n "${BACKUP_HEALTHCHECK_URL:-}" ]]; then
  curl -fsS --max-time 10 "${BACKUP_HEALTHCHECK_URL}" >/dev/null \
    && log "Monitoring heartbeat pinged successfully." \
    || log "WARNING: Failed to ping BACKUP_HEALTHCHECK_URL."
fi

log "Backup complete."
