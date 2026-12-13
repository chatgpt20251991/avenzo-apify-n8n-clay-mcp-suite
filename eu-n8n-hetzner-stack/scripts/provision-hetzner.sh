#!/usr/bin/env bash
# ==============================================================================
# Hetzner Cloud Ubuntu 24.04 LTS — 15-Minute Dedicated Client EU n8n Provisioner
# ==============================================================================
# Region recommendation: Falkenstein (fsn1) or Nuremberg (nbg1) — 100% EU / DE
# Server sizing:
#   - Starter (<100k exec/mo): Hetzner CX22 (2 vCPU, 4 GB RAM, 40 GB NVMe)
#   - Growth  (<500k exec/mo): Hetzner CX32 (4 vCPU, 8 GB RAM, 80 GB NVMe)
#   - Scale   (1M+ exec/mo)  : Hetzner CPX31 / CCX13 (Dedicated vCPU)
#
# Usage:
#   sudo bash scripts/provision-hetzner.sh \
#     --client acme-bv \
#     --domain n8n.acme.nl \
#     --email ops@jouwbureau.nl \
#     [--monitoring]
# ==============================================================================

set -euo pipefail

CLIENT_SLUG=""
N8N_HOST=""
ACME_EMAIL=""
ENABLE_MONITORING=false
STACK_DIR="/opt/n8n-stack"
DEPLOY_USER="deploy"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
KIT_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"

log() {
  echo "[$(date -u '+%Y-%m-%dT%H:%M:%SZ')] [provision] $*"
}

die() {
  echo "[$(date -u '+%Y-%m-%dT%H:%M:%SZ')] [ERROR] $*" >&2
  exit 1
}

usage() {
  cat <<EOF
Usage: sudo bash $0 --client <slug> --domain <fqdn> --email <email> [--monitoring]

Options:
  --client      Client identifier slug (lowercase alphanumeric/hyphens, e.g. acme-bv)
  --domain      Public FQDN pointed to this VPS IPv4/IPv6 (e.g. n8n.acme.nl)
  --email       Ops email for Let's Encrypt TLS certificates
  --monitoring  Also start the optional Uptime Kuma monitoring profile
EOF
  exit 1
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --client)     CLIENT_SLUG="${2:-}"; shift 2 ;;
    --domain)     N8N_HOST="${2:-}"; shift 2 ;;
    --email)      ACME_EMAIL="${2:-}"; shift 2 ;;
    --monitoring) ENABLE_MONITORING=true; shift ;;
    -h|--help)    usage ;;
    *)            die "Unknown argument: $1" ;;
  esac
done

[[ "${EUID}" -eq 0 ]] || die "Run this script as root (sudo bash $0 ...)."
[[ -n "${CLIENT_SLUG}" && -n "${N8N_HOST}" && -n "${ACME_EMAIL}" ]] || usage
[[ "${CLIENT_SLUG}" =~ ^[a-z0-9-]+$ ]] || die "--client must match ^[a-z0-9-]+$"

export DEBIAN_FRONTEND=noninteractive

log "Starting EU n8n VPS provisioning for client='${CLIENT_SLUG}' domain='${N8N_HOST}'"

# ------------------------------------------------------------------------------
# 1. Base OS packages, Timezone (Europe/Amsterdam) & Automatic Security Updates
# ------------------------------------------------------------------------------
log "1/8 Updating Ubuntu 24.04 packages & configuring unattended security upgrades..."
apt-get update -qq
apt-get upgrade -y -qq
apt-get install -y -qq \
  ca-certificates \
  curl \
  gnupg \
  lsb-release \
  ufw \
  fail2ban \
  unattended-upgrades \
  apt-listchanges \
  jq \
  openssl \
  rsync \
  openssh-client

timedatectl set-timezone Europe/Amsterdam

cat >/etc/apt/apt.conf.d/20auto-upgrades <<'EOF'
APT::Periodic::Update-Package-Lists "1";
APT::Periodic::Download-Upgradeable-Packages "1";
APT::Periodic::AutocleanInterval "7";
APT::Periodic::Unattended-Upgrade "1";
EOF

# ------------------------------------------------------------------------------
# 2. Swap Space Safety Net (2 GB swapfile if none exists)
# ------------------------------------------------------------------------------
if ! swapon --show | grep -q '/swapfile'; then
  log "2/8 Creating 2 GB swapfile for OOM resilience..."
  fallocate -l 2G /swapfile
  chmod 600 /swapfile
  mkswap /swapfile >/dev/null
  swapon /swapfile
  echo '/swapfile none swap sw 0 0' >>/etc/fstab
  sysctl -w vm.swappiness=10 >/dev/null
  echo 'vm.swappiness=10' >/etc/sysctl.d/99-n8n-swap.conf
else
  log "2/8 Swapfile already configured; skipping."
fi

# ------------------------------------------------------------------------------
# 3. Hardened Deploy User & SSH Lockdown
# ------------------------------------------------------------------------------
log "3/8 Configuring non-root '${DEPLOY_USER}' user and hardening SSH..."
if ! id -u "${DEPLOY_USER}" >/dev/null 2>&1; then
  useradd --create-home --shell /bin/bash "${DEPLOY_USER}"
  usermod -aG sudo "${DEPLOY_USER}"
fi

if [[ -f /root/.ssh/authorized_keys ]]; then
  install -d -m 700 -o "${DEPLOY_USER}" -g "${DEPLOY_USER}" "/home/${DEPLOY_USER}/.ssh"
  cp /root/.ssh/authorized_keys "/home/${DEPLOY_USER}/.ssh/authorized_keys"
  chown "${DEPLOY_USER}:${DEPLOY_USER}" "/home/${DEPLOY_USER}/.ssh/authorized_keys"
  chmod 600 "/home/${DEPLOY_USER}/.ssh/authorized_keys"

  # Only disable password auth when SSH keys are confirmed present!
  cat >/etc/ssh/sshd_config.d/99-hardening.conf <<'EOF'
PasswordAuthentication no
KbdInteractiveAuthentication no
PermitRootLogin prohibit-password
PubkeyAuthentication yes
MaxAuthTries 3
LoginGraceTime 30
X11Forwarding no
ClientAliveInterval 300
ClientAliveCountMax 2
EOF
  sshd -t && systemctl reload ssh || systemctl reload sshd
else
  log "WARNING: /root/.ssh/authorized_keys not found — keeping SSH password login enabled to prevent lockout!"
fi

# ------------------------------------------------------------------------------
# 4. UFW Firewall (Only 22, 80, 443/tcp+udp)
# ------------------------------------------------------------------------------
log "4/8 Configuring UFW firewall..."
ufw default deny incoming
ufw default allow outgoing
ufw allow OpenSSH
ufw allow 80/tcp comment 'Caddy ACME HTTP-01 + Redirect'
ufw allow 443/tcp comment 'Caddy HTTPS'
ufw allow 443/udp comment 'Caddy HTTP/3 QUIC'
ufw --force enable

# ------------------------------------------------------------------------------
# 5. Fail2ban SSH Intrusion Protection
# ------------------------------------------------------------------------------
log "5/8 Configuring Fail2ban..."
cat >/etc/fail2ban/jail.local <<'EOF'
[DEFAULT]
bantime  = 1h
findtime = 10m
maxretry = 5
backend  = systemd

[sshd]
enabled = true
port    = ssh
mode    = aggressive
EOF
systemctl enable --now fail2ban
systemctl restart fail2ban

# ------------------------------------------------------------------------------
# 6. Docker Engine + Compose v2 Plugin (Official Repository)
# ------------------------------------------------------------------------------
log "6/8 Installing Docker Engine & Compose v2..."
if ! command -v docker >/dev/null 2>&1; then
  install -m 0755 -d /etc/apt/keyrings
  curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
  chmod a+r /etc/apt/keyrings/docker.asc
  # shellcheck disable=SC1091
  . /etc/os-release
  echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu ${VERSION_CODENAME} stable" \
    >/etc/apt/sources.list.d/docker.list
  apt-get update -qq
  apt-get install -y -qq docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
fi

cat >/etc/docker/daemon.json <<'EOF'
{
  "log-driver": "json-file",
  "log-opts": {
    "max-size": "15m",
    "max-file": "5"
  },
  "live-restore": true
}
EOF
systemctl enable --now docker
systemctl reload docker || systemctl restart docker
usermod -aG docker "${DEPLOY_USER}"

# ------------------------------------------------------------------------------
# 7. Deploy Stack Files, Generate Strong Secrets & Configure Daily Backup Cron
# ------------------------------------------------------------------------------
log "7/8 Deploying EU n8n stack into ${STACK_DIR}..."
install -d -m 750 "${STACK_DIR}" "${STACK_DIR}/scripts" /var/backups/n8n

cp "${KIT_ROOT}/docker-compose.yml" "${STACK_DIR}/docker-compose.yml"
cp "${KIT_ROOT}/Caddyfile" "${STACK_DIR}/Caddyfile"
cp "${KIT_ROOT}/.env.example" "${STACK_DIR}/.env.example"
cp "${KIT_ROOT}/scripts/backup.sh" "${STACK_DIR}/scripts/backup.sh"
chmod 750 "${STACK_DIR}/scripts/backup.sh"

ENV_FILE="${STACK_DIR}/.env"
if [[ ! -f "${ENV_FILE}" ]]; then
  N8N_ENC_KEY="$(openssl rand -hex 32)"
  PG_PASS="$(openssl rand -base64 32 | tr -dc 'A-Za-z0-9' | head -c 32)"
  REDIS_PASS="$(openssl rand -base64 32 | tr -dc 'A-Za-z0-9' | head -c 32)"
  GPG_PASS="$(openssl rand -base64 36 | tr -dc 'A-Za-z0-9' | head -c 36)"

  printf '%s\n' "${GPG_PASS}" >/root/.n8n-backup-gpg-passphrase
  chmod 600 /root/.n8n-backup-gpg-passphrase

  cat >"${ENV_FILE}" <<EOF
CLIENT_SLUG=${CLIENT_SLUG}
N8N_HOST=${N8N_HOST}
ACME_EMAIL=${ACME_EMAIL}
KUMA_HOST=status.${N8N_HOST#n8n.}

N8N_VERSION=1.78.1
GENERIC_TIMEZONE=Europe/Amsterdam
N8N_WORKER_REPLICAS=1
N8N_WORKER_CONCURRENCY=10
N8N_BLOCK_ENV_ACCESS_IN_NODE=true
N8N_LOG_LEVEL=info
EXECUTIONS_DATA_SAVE_ON_SUCCESS=all
EXECUTIONS_DATA_MAX_AGE=336
EXECUTIONS_DATA_PRUNE_MAX_COUNT=50000

N8N_ENCRYPTION_KEY=${N8N_ENC_KEY}

POSTGRES_DB=n8n_${CLIENT_SLUG//-/_}
POSTGRES_USER=n8n_svc_${CLIENT_SLUG//-/_}
POSTGRES_PASSWORD=${PG_PASS}
DB_POSTGRESDB_POOL_SIZE=10

REDIS_PASSWORD=${REDIS_PASS}
REDIS_MAXMEMORY=512mb

N8N_EMAIL_MODE=smtp
N8N_SMTP_HOST=
N8N_SMTP_PORT=587
N8N_SMTP_USER=
N8N_SMTP_PASS=
N8N_SMTP_SENDER=n8n-alerts@${N8N_HOST#n8n.}
N8N_SMTP_SSL=false

BACKUP_LOCAL_DIR=/var/backups/n8n
BACKUP_RETENTION_DAYS=30
BACKUP_GPG_RECIPIENT=
BACKUP_GPG_PASSPHRASE_FILE=/root/.n8n-backup-gpg-passphrase

HETZNER_STORAGEBOX_ENABLED=false
HETZNER_STORAGEBOX_USER=
HETZNER_STORAGEBOX_HOST=
HETZNER_STORAGEBOX_PORT=23
HETZNER_STORAGEBOX_SSH_KEY=/root/.ssh/id_ed25519_storagebox
HETZNER_STORAGEBOX_PATH=/backups/n8n/${CLIENT_SLUG}

S3_BACKUP_ENABLED=false
S3_BACKUP_BUCKET=
S3_ENDPOINT_URL=https://fsn1.your-objectstorage.com
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_DEFAULT_REGION=eu-central-1
BACKUP_HEALTHCHECK_URL=
EOF
  chmod 600 "${ENV_FILE}"
  log "Generated new secrets in ${ENV_FILE} and /root/.n8n-backup-gpg-passphrase."
  log "IMPORTANT: Store N8N_ENCRYPTION_KEY and the GPG backup passphrase in your client password vault NOW!"
else
  log "Existing ${ENV_FILE} preserved."
fi

# Install daily encrypted backup cron at 02:30 Europe/Amsterdam
cat >/etc/cron.d/n8n-daily-backup <<EOF
SHELL=/bin/bash
PATH=/usr/local/sbin:/usr/local/bin:/sbin:/bin:/usr/sbin:/usr/bin
30 2 * * * root ${STACK_DIR}/scripts/backup.sh >> /var/log/n8n-backup.log 2>&1
EOF
chmod 644 /etc/cron.d/n8n-daily-backup

# ------------------------------------------------------------------------------
# 8. Boot Stack & Verify Live HTTPS Endpoint
# ------------------------------------------------------------------------------
log "8/8 Pulling images and starting Docker Compose stack..."
cd "${STACK_DIR}"
COMPOSE_ARGS=()
if [[ "${ENABLE_MONITORING}" == "true" ]]; then
  COMPOSE_ARGS+=(--profile monitoring)
fi

docker compose "${COMPOSE_ARGS[@]}" pull
docker compose "${COMPOSE_ARGS[@]}" up -d

log "Waiting for n8n-main health check..."
for i in $(seq 1 30); do
  if docker compose exec -T n8n-main wget -qO- http://127.0.0.1:5678/healthz >/dev/null 2>&1; then
    log "n8n-main is HEALTHY inside container network!"
    break
  fi
  sleep 3
  if [[ "$i" -eq 30 ]]; then
    log "WARNING: n8n-main did not pass healthcheck within 90s. Inspect: docker compose logs -f n8n-main"
  fi
done

cat <<EOF

================================================================================
EU n8n DEDICATED CLIENT DEPLOYMENT COMPLETE
================================================================================
  Client slug     : ${CLIENT_SLUG}
  Public URL      : https://${N8N_HOST}
  Stack directory : ${STACK_DIR}
  Monitoring      : ${ENABLE_MONITORING} (SSH tunnel: ssh -L 3001:127.0.0.1:3001 ${DEPLOY_USER}@${N8N_HOST})
  Daily backup    : 02:30 Europe/Amsterdam -> /etc/cron.d/n8n-daily-backup

NEXT MANDATORY CHECKLIST (BEFORE HANDOVER):
  1. Verify DNS A/AAAA record for ${N8N_HOST} points to this VPS IP.
  2. Open https://${N8N_HOST} and create the initial Owner account (strong 2FA!).
  3. Copy N8N_ENCRYPTION_KEY & /root/.n8n-backup-gpg-passphrase into 1Password/Bitwarden.
  4. Configure HETZNER_STORAGEBOX_ENABLED=true or S3_BACKUP_ENABLED=true in ${ENV_FILE}.
  5. Test backup end-to-end: sudo ${STACK_DIR}/scripts/backup.sh
================================================================================
EOF
