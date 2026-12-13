# Benelux ERP & E-Commerce Streamable-HTTP MCP Server (`Bol.com v10`, `AFAS Profit`, `Teamleader / Exact`)

Open-source Remote Streamable-HTTP Model Context Protocol (`@modelcontextprotocol/sdk`) server connecting Claude, Cursor, Windsurf, and custom AI agents safely to Dutch and Belgian business back-offices:

1. **Bol.com Retailer API v10** (read-only order status, open shipments, return overview, and offer inventory checks)
2. **AFAS Profit REST GetConnectors** (read-only debtor lookup, invoice status, and project dossier queries)
3. **Teamleader Focus & Exact CRM** (read-only company lookup, open deals, and invoice aging)

Includes Bearer Token authentication (`HTTP 401`), per-token sliding-window rate limiting (`HTTP 429`), GDPR/AVG structured audit logging (zero raw PII stored in audit logs), and a built-in `SANDBOX_MODE=true` demo mode so you can test all 9 tools immediately without live ERP credentials.

## Quick Start (Sandbox Demo Mode)

```bash
cd benelux-erp-mcp-server
npm install
npm run dev
npm run test:e2e
```

## Production Deployment & Custom Write-Connectors

Built and maintained by **Avenzo Digital** ([avenzodigital.nl](https://avenzodigital.nl)). Need OAuth 2.1 SSO, write-actions, Exact Online / Picqer / Monta / Sendcloud connectors, or isolated EU Hetzner hosting with SLA? Reach out via [avenzodigital.nl/contact/](https://avenzodigital.nl/contact/).
