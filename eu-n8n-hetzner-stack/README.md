# EU Self-Hosted n8n Queue-Mode Production Stack (Hetzner DE/FI)

Hardened single-tenant Docker Compose deployment for running **n8n in Queue Mode** inside the European Union (Hetzner Cloud Falkenstein, Nuremberg, or Helsinki):

- **Caddy 2**: Automatic Let's Encrypt TLS and HSTS security headers
- **n8n Main + Dedicated n8n Workers**: Offloads heavy webhook and Apify/AI executions via **Redis 7 (BullMQ)**
- **PostgreSQL 16**: Tuned persistent database with checksums and 14-day execution pruning for GDPR/AVG hygiene
- **Automated Encrypted Backups**: `scripts/backup.sh` creates daily AES-256 GPG backups to Hetzner Storage Box or EU S3
- **15-Minute Ubuntu 24.04 Provisioner**: `scripts/provision-hetzner.sh` configures UFW, Fail2ban, and Docker Compose

## Calculate Your Zapier / Make Savings

Compare your current Zapier or Make monthly spend against a dedicated EU n8n stack using our interactive TCO calculator at [avenzodigital.nl/tools/](https://avenzodigital.nl/tools/). For zero-downtime migration and managed EU hosting, visit [avenzodigital.nl/expertise/ai-automatisering/](https://avenzodigital.nl/expertise/ai-automatisering/).
