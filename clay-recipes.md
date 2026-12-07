# Clay HTTP API Enrichment Recipes: Apify Intelligence Suite

Use these 4 plug-and-play **Clay HTTP API** column recipes to enrich any Clay table with live contact data, Ad-Pixels, DMARC security, clean news Markdown, visual screenshot/PDF diffs, and ATS hiring velocity signals: at a fraction of legacy enrichment credit costs.

> **Prerequisite (1-time setup in Clay):**
> 1. Get your Apify API token from **Apify Console -> Settings -> Integrations**.
> 2. Replace `avenzodata` with your published Apify username (note: in Apify REST URLs, use a tilde `~` instead of a slash `/`, e.g. `myhandle~contact-pixel-enricher`).
> 3. In Clay, store your token safely or add header `Authorization: Bearer apify_api_XXXXXX`.
> 4. Always use the synchronous dataset endpoint `/run-sync-get-dataset-items?timeout=60` so Clay receives the enriched JSON array directly in a single HTTP request!

---

## Recipe 1: `contact-pixel-enricher`: Ad-Pixels, Emails, Tech Stack, DNS/DMARC & Pitch Score

**Best for:** Agency outbound tables (from Google Maps, Apollo, LinkedIn Sales Nav, or StoreLeads) where you want to qualify leads by *missing tracking pixels*, *missing DMARC*, and *verified public contacts*.

### Step 1: Add HTTP API Column
- **Column Name:** `Apify - Contact & Pixel Audit`
- **Method:** `POST`
- **Endpoint:**
  ```text
  https://api.apify.com/v2/acts/avenzodata~website-contact-pixel-enricher/run-sync-get-dataset-items?timeout=90
  ```
- **Headers:**
  ```json
  {
    "Authorization": "Bearer YOUR_APIFY_API_TOKEN",
    "Content-Type": "application/json"
  }
  ```
- **Body (JSON):** (Map `{{Domain}}` to your Clay domain column)
  ```json
  {
    "startUrls": [
      { "url": "https://{{Domain}}" }
    ],
    "maxPagesPerDomain": 2,
    "detectAdPixels": true,
    "detectTechStack": true,
    "checkDnsSecurity": true,
    "computePitchScore": true
  }
  ```
- **Only Run If (Conditional Formula):**
  ```javascript
  !!{{Domain}} && !{{Domain}}.includes("linkedin.com") && !{{Domain}}.includes("facebook.com")
  ```
- **Rate Limit Setting (Recommended):** Max `5` requests per `1` second (avoids Apify concurrent-run caps on Starter plans).

### Step 2: Extract Response Fields into Clay Columns
Click any cell in the HTTP response column -> hover each JSON field -> **Add as column**:

| Clay Column Name | JSON Path | Use in Outbound |
| --- | --- | --- |
| `Pitch Score` | `[0].pitchScore` | Route leads `>= 50` to Instantly / Smartlead |
| `Primary Email` | `[0].emails[0]` | Fallback / verification email |
| `LinkedIn Company` | `[0].socials.linkedin` | Feed into Clay "Find People at Company" |
| `Meta Pixel Active` | `[0].pixels.metaPixel` | Pitch Paid Social / Remarketing |
| `Google Ads Tag` | `[0].pixels.googleAds` | Pitch PPC / Conversion Tracking |
| `DMARC Policy` | `[0].dns.dmarcPolicy` | Pitch Deliverability / IT Security |
| `Email Provider` | `[0].dns.emailProvider` | Filter Google Workspace vs Microsoft 365 |
| `Tech Stack` | `[0].techStack` | Personalize for Shopify / WordPress / Webflow |
| `Top Pitch Angle` | `[0].pitchAngles[0]` | Drop straight into cold email opener |

### Step 3: Optional Clay AI Prompt Column (Personalized First Line)
```text
Write a concise 1-sentence B2B cold email observation for {{Company Name}} ({{Domain}}).
Facts from live audit:
- Pitch Score: {{Pitch Score}}/100
- Meta Pixel installed: {{Meta Pixel Active}}
- Google Ads Tag installed: {{Google Ads Tag}}
- DMARC policy: {{DMARC Policy}}
- Top Audit Finding: {{Top Pitch Angle}}

Keep it factual, helpful, zero hype, max 24 words.
```

---

## Recipe 2: `google-news-markdown`: Fresh Account News Trigger for AI Personalization

**Best for:** ABM / Enterprise outbound tables where referencing a *real recent press release, funding round, product launch, or partnership* doubles reply rates.

### Step 1: Add HTTP API Column
- **Column Name:** `Apify - Recent Company News`
- **Method:** `POST`
- **Endpoint:**
  ```text
  https://api.apify.com/v2/acts/avenzodata~google-news-markdown-monitor/run-sync-get-dataset-items?timeout=90
  ```
- **Headers:**
  ```json
  {
    "Authorization": "Bearer YOUR_APIFY_API_TOKEN",
    "Content-Type": "application/json"
  }
  ```
- **Body (JSON):**
  ```json
  {
    "queries": ["\"{{Company Name}}\""],
    "language": "en",
    "country": "US",
    "timeRange": "30d",
    "maxArticlesPerQuery": 3,
    "includeMarkdown": true,
    "maxMarkdownChars": 1500
  }
  ```
- **Only Run If:**
  ```javascript
  !!{{Company Name}} && {{Employee Count}} >= 25
  ```

### Step 2: Extract Response Fields into Clay Columns

| Clay Column Name | JSON Path | Purpose |
| --- | --- | --- |
| `Latest News Title` | `[0].title` | Reference exact headline |
| `News Source` | `[0].source` | Credibility cue (TechCrunch, FD, Forbes) |
| `Published Date` | `[0].publishedAt` | Filter news `< 30` days old |
| `Article URL` | `[0].url` | Proof link for AE call prep |
| `Clean Markdown` | `[0].markdown` | Feed directly into OpenAI/Claude column (no noisy HTML!) |

---

## Recipe 3: `screenshot-pdf-diff`: Visual Website Audit & Competitor Page Change Monitor

**Best for:** CRO / Web Design / SaaS agencies sending visual teardown pitches, or monitoring prospect pricing/landing pages for changes.

### Step 1: Add HTTP API Column
- **Column Name:** `Apify - Visual Snapshot & Diff`
- **Method:** `POST`
- **Endpoint:**
  ```text
  https://api.apify.com/v2/acts/avenzodata~website-screenshot-pdf-diff/run-sync-get-dataset-items?timeout=120
  ```
- **Headers:**
  ```json
  {
    "Authorization": "Bearer YOUR_APIFY_API_TOKEN",
    "Content-Type": "application/json"
  }
  ```
- **Body (JSON):**
  ```json
  {
    "urls": ["https://{{Domain}}"],
    "viewportWidth": 1440,
    "viewportHeight": 900,
    "fullPage": true,
    "generatePdf": true,
    "compareWithBaseline": true,
    "baselineKey": "{{Domain}}"
  }
  ```
- **Only Run If:**
  ```javascript
  !!{{Domain}} && {{Pitch Score}} >= 50
  ```

### Step 2: Extract Response Fields into Clay Columns

| Clay Column Name | JSON Path | Purpose |
| --- | --- | --- |
| `Screenshot URL` | `[0].screenshotUrl` | Pass to Vision LLM or embed in personalized landing page |
| `Audit PDF URL` | `[0].pdfUrl` | Attach to agency proposal / CRM note |
| `Visual Diff %` | `[0].diffPercentage` | Trigger alert when a prospect redesigns pricing/hero (`> 5%`) |
| `Diff Image URL` | `[0].diffImageUrl` | Red-highlighted pixel diff for Slack alert |
| `Page Load (ms)` | `[0].loadTimeMs` | Pitch Core Web Vitals / speed optimization if `> 3500` |

---

## Recipe 4: `ats-jobs-index`: Live Hiring Velocity & Tech-Stack Buying Signals

**Best for:** Recruiting agencies, DevShops, RevOps consultancies, and B2B SaaS teams targeting accounts that are *actively expanding* specific teams (budget confirmed!).

### Step 1: Add HTTP API Column
- **Column Name:** `Apify - ATS Hiring Signals`
- **Method:** `POST`
- **Endpoint:**
  ```text
  https://api.apify.com/v2/acts/avenzodata~ats-jobs-hiring-signals-engine/run-sync-get-dataset-items?timeout=90
  ```
- **Headers:**
  ```json
  {
    "Authorization": "Bearer YOUR_APIFY_API_TOKEN",
    "Content-Type": "application/json"
  }
  ```
- **Body (JSON):**
  ```json
  {
    "mode": "hiring-signals",
    "domains": ["{{Domain}}"],
    "targetDepartments": ["Engineering", "Sales", "Marketing", "RevOps", "Data"],
    "includeRoleBreakdown": true,
    "detectTechKeywords": true
  }
  ```
- **Only Run If:**
  ```javascript
  !!{{Domain}}
  ```

### Step 2: Extract Response Fields into Clay Columns

| Clay Column Name | JSON Path | Purpose |
| --- | --- | --- |
| `ATS Platform` | `[0].atsPlatform` | Greenhouse, Lever, Ashby, Recruitee, Workable, etc. |
| `Hiring Velocity Score` | `[0].hiringVelocityScore` | Filter `>= 60` for top-tier high-intent accounts |
| `Open Roles Count` | `[0].openRolesCount` | Quantify team expansion in outreach copy |
| `Top Hiring Depts` | `[0].topDepartments` | Route Engineering vs Sales vs Marketing offers |
| `Sample Role Titles` | `[0].sampleTitles[0]` | Mention exact open role in subject line / opener |
| `Job Tech Keywords` | `[0].techKeywords` | Uncover hidden internal stack (Snowflake, dbt, HubSpot, etc.) |

---

## Bonus: Push Leads *Into* Clay via Webhook (from n8n Workflow 03)

Instead of paying Clay to run every row individually, let **n8n + Apify** batch-process 100+ domains cheaply and push ONLY qualified accounts (`hiringVelocityScore >= 60` or `pitchScore >= 50`) into Clay:

1. In Clay, click **Create New -> Table -> Import Data from Webhook**.
2. Copy the generated `https://api.clay.com/v3/sources/webhook/pull-in-data-from-a-webhook-...` URL.
3. Set that URL as `CLAY_WEBHOOK_URL` in your n8n environment variables.
4. Run **Workflow 03 (`03-ats-hiring-signals-outbound.json`)**: only pre-scored, enriched high-intent accounts arrive in Clay, ready for Clay's waterfall email finder (Prospeo / Findymail / LeadMagic) and final sequencing into Smartlead / Instantly / HubSpot.

### Estimated Unit Economics (Clay + Apify PPE)
- Running `contact-pixel-enricher` on 1,000 domains via Apify: ~**$3: $6 total** (vs. $80: $150 in native Clay credits for multi-provider enrichment).
- Combining batch pre-filtering in n8n + Clay Webhook reduces Clay credit consumption by **60: 80%** while improving data accuracy.


---

## Recipe 5: `eu-webshop-xray`: Pre-Consent Cookie v2, EAA WCAG & DMARC Compliance Score

- **Endpoint:** `https://api.apify.com/v2/acts/avenzodata~eu-webshop-xray/run-sync-get-dataset-items?timeout=120`
- **Body (JSON):**
  ```json
  {
    "domains": ["{{Domain}}"],
    "locale": "nl-NL",
    "runAxeAudit": true,
    "generateHtmlScorecards": false
  }
  ```
- **Extract Columns:** `[0].dealScore`, `[0].recommendedOffer`, `[0].preConsentCookiesCount`, `[0].dmarcPolicy`, `[0].wcagCriticalCount`.

---

## Recipe 6: `geo-ai-search-auditor`: ChatGPT, Perplexity & Google AI Visibility Score

- **Endpoint:** `https://api.apify.com/v2/acts/avenzodata~geo-ai-search-auditor/run-sync-get-dataset-items?timeout=90`
- **Body (JSON):**
  ```json
  {
    "clientDomain": "{{Domain}}",
    "competitorDomains": ["{{Competitor1}}", "{{Competitor2}}"],
    "niche": "{{Industry}}",
    "language": "en",
    "generateHtmlReport": false
  }
  ```
- **Extract Columns:** `[0].geoScore`, `[0].grade`, `[0].llmsTxtFound`, `[0].aiSearchBotsAllowedCount`.

---

## Recipe 7: `multi-keyword-autocomplete`: Cross-Platform Buyer Intent Expansion

- **Endpoint:** `https://api.apify.com/v2/acts/avenzodata~multi-keyword-autocomplete/run-sync-get-dataset-items?timeout=90`
- **Body (JSON):**
  ```json
  {
    "seedKeywords": ["{{ProductKeyword}}"],
    "platforms": ["google", "youtube", "amazon", "bing"],
    "language": "en",
    "country": "US",
    "expansionMode": "questions",
    "maxSuggestionsPerSeed": 30
  }
  ```
- **Extract Columns:** `[0].keyword`, `[0].platformCount`, `[0].intent`, `[0].opportunityScore`.

---

## Recipe 8: `pdf-docx-excel-markdown`: Document & Proposal Ingestion for AI Workflows

- **Endpoint:** `https://api.apify.com/v2/acts/avenzodata~pdf-docx-excel-markdown/run-sync-get-dataset-items?timeout=90`
- **Body (JSON):**
  ```json
  {
    "documentUrls": ["{{DocumentUrl}}"],
    "chunkSizeChars": 1200,
    "extractTables": true
  }
  ```
- **Extract Columns:** `[0].markdown`, `[0].wordCount`, `[0].ragChunks`.

---

## Recipe 9: `audio-podcast-transcriber`: Podcast RSS & Media to Text/SRT/Summary

- **Endpoint:** `https://api.apify.com/v2/acts/avenzodata~audio-podcast-transcriber/run-sync-get-dataset-items?timeout=180`
- **Body (JSON):**
  ```json
  {
    "mediaUrls": ["{{AudioUrl}}"],
    "whisperModel": "tiny",
    "outputFormats": ["text", "markdown", "srt"],
    "generateSummary": true
  }
  ```
- **Extract Columns:** `[0].text`, `[0].summary`, `[0].topics`, `[0].srt`.

---

## Recipe 10: `appstore-googleplay-intel`: Mobile App Ratings & Pain-Point Mining

- **Endpoint:** `https://api.apify.com/v2/acts/avenzodata~appstore-googleplay-intel/run-sync-get-dataset-items?timeout=90`
- **Body (JSON):**
  ```json
  {
    "store": "both",
    "mode": "search",
    "query": "{{BrandName}}",
    "countries": ["us", "nl"],
    "maxResults": 10
  }
  ```
- **Extract Columns:** `[0].title`, `[0].rating`, `[0].ratingsCount`, `[0].painPointTags`.
