# Avenzo Data: Benelux ERP MCP Server, EU n8n Stack, Clay HTTP Recipes & 10-Actor Apify Suite

[![avenzo-apify-n8n-clay-mcp-suite MCP server](https://glama.ai/mcp/servers/chatgpt20251991/avenzo-apify-n8n-clay-mcp-suite/badges/score.svg)](https://glama.ai/mcp/servers/chatgpt20251991/avenzo-apify-n8n-clay-mcp-suite)

Open-source B2B automation, compliance, and AI agent infrastructure built by **Avenzo Digital** ([avenzodigital.nl](https://avenzodigital.nl)):

1. **`benelux-erp-mcp-server/`**: Standalone Streamable-HTTP Model Context Protocol (`@modelcontextprotocol/sdk`) server for **Bol.com Retailer API v10**, **AFAS Profit REST**, and **Teamleader Focus / Exact CRM** with Bearer auth, rate limiting, GDPR audit logging, and instant sandbox mode.
2. **`eu-n8n-hetzner-stack/`**: Hardened single-tenant **EU Self-Hosted n8n Queue-Mode** Docker stack (Caddy 2 auto-TLS, Redis 7 BullMQ, PostgreSQL 16, UFW/Fail2ban provisioner, and AES-256 GPG backups for Hetzner EU).
3. **`n8n-workflows/`**: **4 plug-and-play n8n workflow JSONs** (Google Maps to Enriched HubSpot/Slack CRM, Daily Competitor News Digest, ATS Hiring Signals Outbound, and EU Webshop GDPR/Consent Mode v2/WCAG/DMARC Compliance X-Ray).
4. **`clay-recipes.md`**: Copy-paste Clay HTTP API column configurations and JSONPath mappings for all 10 Avenzo Data Apify Actors.
5. **`mcp-config.json`**: Ready-to-use `stdio` and `remote` MCP config exposing all 10 Avenzo Data Actors inside Claude Desktop, Cursor, and Windsurf.

## 10 Production Apify Actors (`110` Public Store Pages on Apify)

| # | Actor | Category | Live Apify Store Link |
| :-: | :--- | :--- | :--- |
| 1 | **Website Contact, Email, Social & Ad Pixel Enricher** | Lead Gen / DNS / Pixels | https://apify.com/avenzodata/website-contact-pixel-enricher |
| 2 | **Google News Scraper & Clean Full-Article Markdown API** | News / RAG / AI | https://apify.com/avenzodata/google-news-markdown-monitor |
| 3 | **Website Screenshot, PDF & Visual Diff API** | DevTools / QA / Monitoring | https://apify.com/avenzodata/website-screenshot-pdf-diff |
| 4 | **Global ATS Jobs & Hiring Signals Engine** | Jobs / B2B Outbound | https://apify.com/avenzodata/ats-jobs-hiring-signals-engine |
| 5 | **EU Webshop X-Ray: Cookie Consent v2, EAA WCAG & DMARC** | E-Commerce / Compliance | https://apify.com/avenzodata/eu-webshop-xray |
| 6 | **PDF, DOCX & Excel to Clean Markdown & RAG Chunks** | AI / Document Parsing | https://apify.com/avenzodata/pdf-docx-excel-markdown |
| 7 | **GEO & AI Search Visibility Competitor Auditor** | SEO / ChatGPT & Perplexity | https://apify.com/avenzodata/geo-ai-search-auditor |
| 8 | **Multi-Platform Keyword Autocomplete (Google, YT, Amazon, Bing)** | SEO / E-Commerce | https://apify.com/avenzodata/multi-keyword-autocomplete |
| 9 | **Audio, Video & Podcast RSS Transcriber (Local Whisper + SRT/VTT)** | AI / Audio / Podcasts | https://apify.com/avenzodata/audio-podcast-transcriber |
| 10 | **App Store & Google Play Intelligence (Apps, Charts & Reviews)** | Mobile / Product Intel | https://apify.com/avenzodata/appstore-googleplay-intel |

## Custom Software, Configurators & Done-For-You Sprints (NL / BE / EU)

Built and maintained by **Avenzo Digital** ([avenzodigital.nl](https://avenzodigital.nl)):

- [Interactive Product & Quote Configurators (13 Live Industry Demos)](https://avenzodigital.nl/configurator-laten-maken/)
- [Custom Client Portals, Back-Office Apps & ERP Integrations](https://avenzodigital.nl/expertise/software-portalen/)
- [Peppol BIS 3.0 (Belgium) & XRechnung 3.0.2 (Germany) UBL 2.1 E-Invoicing Bridge](https://avenzodigital.nl/peppol-xrechnung/)
- [Free Website & Compliance Scan + EU Self-Hosted n8n Calculator](https://avenzodigital.nl/tools/)
- [48-Hour Website Fixes, Pre-Consent Cookie Repairs & DMARC Hardening](https://avenzodigital.nl/website-fixes/)
- [Technical SEO, GEO AI Search Visibility, Google Ads & Meta Ads](https://avenzodigital.nl/seo-marketing/)
- [Google Consent Mode v2 & AP Cookie Compliance Guide](https://avenzodigital.nl/kennis/google-consent-mode-v2-ap-cookies/)
- [EAA & WCAG 2.2 AA Webshop Checklist](https://avenzodigital.nl/kennis/eaa-wcag-2-2-webshop-checklist/)
- [GEO & AI Search Visibility Guide (ChatGPT, Perplexity & Google AI)](https://avenzodigital.nl/kennis/geo-ai-vindbaarheid-chatgpt-perplexity/)
- [SPF, DKIM & DMARC Enforcement Guide](https://avenzodigital.nl/kennis/spf-dkim-dmarc-zakelijke-mail/)

## Inspect & Test Online via Glama MCP Directory

You can inspect our MCP server listing on [Glama MCP Servers](https://glama.ai/mcp/servers/chatgpt20251991/avenzo-apify-n8n-clay-mcp-suite) to:

- Browse all exposed Bol.com Retailer v10, AFAS Profit, Teamleader/Exact CRM, and B2B X-Ray tools and check the server quality score.
- Test the server online before local installation using the [Glama MCP Inspector](https://glama.ai/mcp/inspector).

## License

MIT License. Maintained by [Avenzo Digital](https://avenzodigital.nl) and [Avenzo Data on Apify](https://apify.com/avenzodata).
