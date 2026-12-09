# Avenzo Data: 10-Actor Apify Suite + n8n Workflows, Clay HTTP Recipes & MCP Server Config

Open-source automation templates, **3 plug-and-play n8n workflow JSONs**, **10 Clay HTTP API enrichment recipes**, and a **1-file Model Context Protocol (MCP) configuration** for Claude Desktop and Cursor powered by the **Avenzo Data 10-Actor Suite on Apify** (`https://apify.com/avenzodata`).

Built by **Avenzo Digital** (`https://avenzodigital.nl`). Zero secrets included; drop in your own `APIFY_TOKEN` and run.

---

## 10 Production Apify Actors (Pay-Per-Event + Tiered Store Discounts)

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

---

## What Is Inside This Repository

1. **`n8n-workflows/`** (4 importable JSON blueprints):
   - `01-google-maps-to-enriched-crm.json`: Google Maps -> Contact/Ad-Pixel/DMARC Enricher via `apifyDatasetId` -> Pitch Score filter -> HubSpot, Google Sheets & Slack.
   - `02-brand-competitor-news-digest.json`: Daily brand & competitor news -> clean Markdown -> deduplication -> OpenAI Executive Summary -> Slack & Email.
   - `03-ats-hiring-signals-outbound.json`: Weekly ATS hiring velocity scan -> high-intent filter -> Contact Enricher -> Clay Webhook & HubSpot.
   - `04-eu-webshop-xray-compliance-pipeline.json`: Automated EU Webshop X-Ray (AP pre-consent cookies, Consent Mode v2, EAA WCAG 2.2, DMARC) + GEO AI Search Visibility audit.
2. **`clay-recipes.md`**: Copy-paste Clay HTTP API column configurations + JSONPath extractions for all 10 Apify Actors.
3. **`mcp-config.json`**: Ready-to-use `stdio` and `remote` MCP server config to expose all 10 Actors directly inside Claude Desktop, Cursor, or Windsurf.

## Technical Implementation Guides (NL / EU)

Published by **Avenzo Digital** ([avenzodigital.nl/kennis/](https://avenzodigital.nl/kennis/)):

- [Google Consent Mode v2 & AP Cookie Compliance Guide](https://avenzodigital.nl/kennis/google-consent-mode-v2-ap-cookies/)
- [EAA & WCAG 2.2 AA Webshop Checklist](https://avenzodigital.nl/kennis/eaa-wcag-2-2-webshop-checklist/)
- [GEO & AI Search Visibility (ChatGPT, Perplexity & Google AI)](https://avenzodigital.nl/kennis/geo-ai-vindbaarheid-chatgpt-perplexity/)
- [SPF, DKIM & DMARC Setup Guide (p=reject without spam)](https://avenzodigital.nl/kennis/spf-dkim-dmarc-zakelijke-mail/)
- [Done-for-you 48h Website Fixes & Compliance Sprints](https://avenzodigital.nl/website-fixes/) · [SEO, GEO, Google Ads & Meta Ads](https://avenzodigital.nl/seo-marketing/)

## Quick Start (MCP for Claude Desktop & Cursor)

Copy `mcp-config.json` into your MCP configuration file and set your Apify token (`https://console.apify.com/settings/integrations`).

## License

MIT License. Maintained by [Avenzo Data](https://apify.com/avenzodata) · [Avenzo Digital](https://avenzodigital.nl).