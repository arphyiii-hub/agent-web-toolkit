# Agent Web Toolkit — Zero-Dependency MCP Server & SDKs for AI Agents

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Listed on mcpservers.org](https://mcpservers.org/badge.svg)](https://mcpservers.org/servers/arphyiii-hub/agent-web-toolkit)
[![MCP Compatible](https://img.shields.io/badge/MCP-2024--11--05-purple.svg)](#quick-setup-claude-desktop--cursor--windsurf)
[![Glama MCP Server](https://glama.ai/mcp/servers/arphyiii-hub/agent-web-toolkit/badges/score.svg)](https://glama.ai/mcp/servers/arphyiii-hub/agent-web-toolkit)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen.svg)](#)
[![Node 18+](https://img.shields.io/badge/node-%3E%3D18-brightgreen.svg)](#)
[![Python 3.9+](https://img.shields.io/badge/python-%3E%3D3.9-blue.svg)](#)
[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-arphyiii-hub-agent-web-toolkit-158a0845/badge.svg)](https://www.tensorblock.co/mcp/servers/github-arphyiii-hub-agent-web-toolkit-158a0845)


Give **Claude Desktop, Cursor, Windsurf, LangGraph, CrewAI, and custom AI agents** 7 high-signal, zero-bloat web intelligence tools via a single **zero-dependency Model Context Protocol (MCP) server** + **JavaScript & Python SDKs**.

No headless Chrome containers to babysit. No fragile scrapers. Built on lightweight Cloudflare Edge REST endpoints ([RapidAPI Hub](https://api-hub.arphyiii.homes/)) and bulk Pay-Per-Event [Apify MCP Actors](https://apify.com/arphyiii).

---

## Included Tools (7 MCP Tools · 6 REST APIs · 5 Bulk Apify Actors)

| Tool / Capability | What It Returns (Flat AI-Ready JSON) | RapidAPI REST (Free Tier) | Apify Bulk MCP Actor |
| :--- | :--- | :--- | :--- |
| **1. CleanWeb AI** (`cleanweb_extract`) | Ad-free Markdown, OpenGraph/JSON-LD metadata, LLM token count & RAG chunks | [Subscribe on RapidAPI](https://rapidapi.com/arphyiiihub/api/cleanweb-ai-webpage-to-markdown-rag-chunker) | [Run on Apify Store](https://apify.com/arphyiii/cleanweb-ai-markdown-mcp) |
| **2. TableSnap** (`tablesnap_extract`) | Webpage HTML `<table>` → auto-typed JSON, RFC-4180 CSV, Markdown & schema | [Subscribe on RapidAPI](https://rapidapi.com/arphyiiihub/api/tablesnap-webpage-html-table-to-json-csv) | — |
| **3. SEC EDGAR Financials** (`sec_edgar_financials`) | Multi-tag normalized US GAAP XBRL financials (`NVDA`, `AAPL`, `MSFT`...) | [Subscribe on RapidAPI](https://rapidapi.com/arphyiiihub/api/sec-edgar-financials-filings-intelligence) | [Run on Apify Store](https://apify.com/arphyiii/sec-edgar-financials-mcp) |
| **4. SEC EDGAR Filings** (`sec_edgar_filings`) | Recent `10-K`, `10-Q`, `8-K` & insider `Form 4` filings + direct EDGAR URLs | [Subscribe on RapidAPI](https://rapidapi.com/arphyiiihub/api/sec-edgar-financials-filings-intelligence) | [Run on Apify Store](https://apify.com/arphyiii/sec-edgar-financials-mcp) |
| **5. SiteIntel** (`siteintel_analyze`) | 35+ tech stack signals, SEO score, `/llms.txt`, `GPTBot`/`ClaudeBot` rules & contacts | [Subscribe on RapidAPI](https://rapidapi.com/arphyiiihub/api/siteintel-website-tech-stack-ai-readiness) | [Run on Apify Store](https://apify.com/arphyiii/siteintel-techstack-leads-mcp) |
| **6. DepGuard** (`depguard_audit`) | Live OSV CVE vulnerabilities, fixed versions, deprecation & 0–100 risk score (`npm`/`PyPI`/`crates.io`/`Go`/`Maven`) | [Subscribe on RapidAPI](https://rapidapi.com/arphyiiihub/api/depguard-package-cve-security-registry-intelligence) | [Run on Apify Store](https://apify.com/arphyiii/depguard-cve-audit-mcp) |
| **7. DomainTrust** (`domaintrust_audit`) | Live DNS, MX mail provider, SPF/DMARC grade (`A+`–`F`), webmail/disposable flags & RDAP domain age | [Subscribe on RapidAPI](https://rapidapi.com/arphyiiihub/api/domaintrust-dns-spf-dmarc-deliverability-rdap-age) | [Run on Apify Store](https://apify.com/arphyiii/domaintrust-dns-rdap-mcp) |

> **OpenAPI 3.0.3 Specifications** for every endpoint are published live at [https://api-hub.arphyiii.homes/](https://api-hub.arphyiii.homes/).

---

## Quick Setup: Claude Desktop / Cursor / Windsurf

### Option A — Local Zero-Dependency MCP Server (works with `RAPIDAPI_KEY` or `APIFY_TOKEN`)

```bash
git clone https://github.com/arphyiii-hub/agent-web-toolkit.git
cd agent-web-toolkit
npm test
```

Add to your **Claude Desktop** (`claude_desktop_config.json`) or **Cursor** (`.cursor/mcp.json`):

```json
{
  "mcpServers": {
    "agent-web-toolkit": {
      "command": "node",
      "args": ["/absolute/path/to/agent-web-toolkit/mcp-server/index.mjs"],
      "env": {
        "RAPIDAPI_KEY": "your-rapidapi-key-here"
      }
    }
  }
}
```
*(Or set `"APIFY_TOKEN": "apify_api_..."` instead of `RAPIDAPI_KEY` to execute via Apify Pay-Per-Event Actors!)*

### Option B — Zero-Install Remote MCP via Apify (`mcp.apify.com`)

Connect directly to any of our 5 Actors through Apify's official hosted MCP server without cloning anything:
- `arphyiii/cleanweb-ai-markdown-mcp`
- `arphyiii/sec-edgar-financials-mcp`
- `arphyiii/siteintel-techstack-leads-mcp`
- `arphyiii/depguard-cve-audit-mcp`
- `arphyiii/domaintrust-dns-rdap-mcp`

---

## SDK Quickstarts (Zero External Dependencies)

### JavaScript / Node.js 18+

```js
import { AgentWebClient } from "./sdk/js/index.mjs";

const client = new AgentWebClient({ rapidApiKey: process.env.RAPIDAPI_KEY });

// 1. Live CVE security audit on npm / PyPI / crates.io
const cve = await client.depGuard({ package_name: "lodash", ecosystem: "npm", version: "4.17.15" });
console.log(cve.verdict, cve.risk_score_100, cve.security_summary);

// 2. US SEC EDGAR normalized XBRL financials
const nvda = await client.secFinancials({ ticker: "NVDA", limit: 4 });
console.log(nvda.latest_snapshot.revenue, nvda.latest_snapshot.net_income);

// 3. Domain deliverability & RDAP registration age
const trust = await client.domainTrust({ domain: "cloudflare.com" });
console.log(trust.deliverability_grade, trust.email_auth.dmarc, trust.registration_rdap);
```

### Python 3.9+ (Stdlib Only — `pip install` Not Required)

```python
from sdk.python.agent_web_toolkit import AgentWebClient

client = AgentWebClient(rapidapi_key="YOUR_RAPIDAPI_KEY")

report = client.domaintrust("stripe.com")
print(report["deliverability_grade"], report["lead_classification"]["email_provider"])

filings = client.sec_filings("AAPL", form_types="10-K,10-Q,8-K", limit=5)
for f in filings["filings"]:
    print(f["form"], f["filing_date"], f["document_url"])
```

---

## Sample Real Output

### `depguard_audit` (`npm:lodash@4.17.15`)
```json
{
  "ok": true,
  "verdict": "HIGH_RISK_CVE",
  "risk_score_100": 70,
  "is_outdated": true,
  "recommended_version": "4.18.1",
  "security_summary": {
    "total_vulnerabilities": 5,
    "severity_breakdown": { "CRITICAL": 0, "HIGH": 2, "MEDIUM": 3, "LOW": 0, "UNKNOWN": 0 }
  }
}
```

### `domaintrust_audit` (`cloudflare.com`)
```json
{
  "ok": true,
  "domain": "cloudflare.com",
  "email_security_score_100": 100,
  "deliverability_grade": "A+",
  "lead_classification": { "is_business_domain": true, "is_free_webmail": false, "is_disposable": false },
  "email_auth": { "spf": { "present": true, "strictness": "hardfail (-all)" }, "dmarc": { "present": true, "policy": "reject" } }
}
```

---

## Running Tests

```bash
npm test
```

## Glama MCP Directory

Explore `agent-web-toolkit` on [Glama MCP Servers](https://glama.ai/mcp/servers/arphyiii-hub/agent-web-toolkit) to:
- Browse the server's 7 tools and check its quality score
- Test the server online using [MCP Inspector](https://glama.ai/mcp/inspector)

## License

MIT © 2026 [arphyiii](https://github.com/arphyiii-hub) · Built by [FastShip Tools Studio](https://tools.arphyiii.homes/)
