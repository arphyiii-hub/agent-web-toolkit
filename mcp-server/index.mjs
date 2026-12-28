#!/usr/bin/env node
/**
 * Agent Web Toolkit — Zero-Dependency Model Context Protocol (MCP) Stdio Server
 *
 * Exposes 7 AI-Agent tools over JSON-RPC 2.0 stdio for Claude Desktop, Cursor, Windsurf & Cline:
 *   1. cleanweb_extract       — Webpage -> clean Markdown, metadata, token count & RAG chunks
 *   2. tablesnap_extract      — Webpage HTML tables -> typed JSON, CSV & Markdown
 *   3. sec_edgar_financials   — US SEC EDGAR XBRL financials (Revenue, Net Income, EPS, Cash Flow)
 *   4. sec_edgar_filings      — Recent 10-K / 10-Q / 8-K / Form 4 filings with EDGAR links
 *   5. siteintel_analyze      — Tech stack (35+ signals), SEO score, llms.txt & AI crawler rules
 *   6. depguard_audit         — Live OSV CVE vulnerability audit & npm/PyPI/crates registry check
 *   7. domaintrust_audit      — DNS, MX mail provider, SPF/DMARC deliverability grade & RDAP age
 *
 * Configure via environment variable:
 *   RAPIDAPI_KEY=<your-rapidapi-key>   (for RapidAPI Hub endpoints)
 *   or APIFY_TOKEN=<your-apify-token>  (for Apify Store MCP Actors)
 */
import readline from "node:readline";
import { AgentWebClient } from "../sdk/js/index.mjs";

const SERVER_INFO = { name: "agent-web-toolkit", version: "1.0.0" };
const PROTOCOL_VERSION = "2024-11-05";

export const TOOLS = [
  {
    name: "cleanweb_extract",
    description: "Strip ads and boilerplate from any public webpage into clean Markdown, structured metadata, LLM token count, and optional token-bounded RAG chunks.",
    inputSchema: {
      type: "object",
      properties: {
        url: { type: "string", description: "Public HTTP/HTTPS URL to extract." },
        include_links: { type: "boolean", default: true },
        include_images: { type: "boolean", default: false },
        include_frontmatter: { type: "boolean", default: true },
        max_tokens: { type: "integer", default: 0, description: "Optional token cap (0 = unlimited)." },
        chunk_tokens: { type: "integer", default: 0, description: "If > 0, splits Markdown into RAG chunks." }
      },
      required: ["url"]
    }
  },
  {
    name: "tablesnap_extract",
    description: "Parse HTML tables from any public webpage into auto-typed JSON arrays, RFC-4180 CSV, Markdown tables, and inferred column schemas.",
    inputSchema: {
      type: "object",
      properties: {
        url: { type: "string", description: "Public webpage URL containing HTML tables." },
        table_index: { type: "integer", default: -1, description: "0-based table index (-1 returns all tables)." },
        auto_type: { type: "boolean", default: true },
        max_rows: { type: "integer", default: 200 }
      },
      required: ["url"]
    }
  },
  {
    name: "sec_edgar_financials",
    description: "Fetch official US SEC EDGAR XBRL financials (Revenue, Net Income, Operating Income, Diluted EPS, Cash Flow, Balance Sheet) by stock ticker.",
    inputSchema: {
      type: "object",
      properties: {
        ticker: { type: "string", description: "US stock ticker symbol (e.g. NVDA, AAPL, MSFT, TSLA)." },
        forms: { type: "string", default: "10-K,10-Q" },
        limit: { type: "integer", default: 6 }
      },
      required: ["ticker"]
    }
  },
  {
    name: "sec_edgar_filings",
    description: "List recent official SEC EDGAR filings (10-K, 10-Q, 8-K, Form 4) with filing dates and direct SEC document URLs.",
    inputSchema: {
      type: "object",
      properties: {
        ticker: { type: "string", description: "US stock ticker symbol." },
        form_types: { type: "string", default: "10-K,10-Q,8-K,4" },
        limit: { type: "integer", default: 10 }
      },
      required: ["ticker"]
    }
  },
  {
    name: "siteintel_analyze",
    description: "Detect 35+ web technologies, score SEO (0-100), inspect /llms.txt & /robots.txt AI crawler policies (GPTBot, ClaudeBot, PerplexityBot), and extract public emails, socials & RSS feeds.",
    inputSchema: {
      type: "object",
      properties: {
        url: { type: "string", description: "Public website URL or domain." },
        check_ai_files: { type: "boolean", default: true }
      },
      required: ["url"]
    }
  },
  {
    name: "depguard_audit",
    description: "Audit any npm, PyPI, crates.io, Go, Maven, or NuGet open-source package for live OSV CVE vulnerabilities, fixed versions, deprecation flags, and a 0-100 risk verdict.",
    inputSchema: {
      type: "object",
      properties: {
        package_name: { type: "string", description: "Package name (e.g. lodash, requests, serde)." },
        ecosystem: { type: "string", default: "npm", description: "npm, PyPI, crates.io, Go, Maven, NuGet, RubyGems, Packagist." },
        version: { type: "string", default: "", description: "Optional version to check (e.g. 4.17.15)." }
      },
      required: ["package_name"]
    }
  },
  {
    name: "domaintrust_audit",
    description: "Audit any domain or B2B lead email host for live DNS records, MX mail provider, SPF/DMARC deliverability grade (A+ to F), webmail/disposable flags, and official RDAP domain registration age.",
    inputSchema: {
      type: "object",
      properties: {
        domain: { type: "string", description: "Public domain, URL, or email address (e.g. stripe.com)." },
        include_rdap: { type: "boolean", default: true }
      },
      required: ["domain"]
    }
  }
];

const client = new AgentWebClient({
  rapidApiKey: process.env.RAPIDAPI_KEY || "",
  apifyToken: process.env.APIFY_TOKEN || ""
});

async function dispatchTool(name, args = {}) {
  switch (name) {
    case "cleanweb_extract": return client.cleanWeb(args);
    case "tablesnap_extract": return client.tableSnap(args);
    case "sec_edgar_financials": return client.secFinancials(args);
    case "sec_edgar_filings": return client.secFilings(args);
    case "siteintel_analyze": return client.siteIntel(args);
    case "depguard_audit": return client.depGuard(args);
    case "domaintrust_audit": return client.domainTrust(args);
    default: throw new Error(`Unknown tool: ${name}`);
  }
}

function send(msg) {
  process.stdout.write(JSON.stringify(msg) + "\n");
}

async function handleMessage(req) {
  if (!req || req.jsonrpc !== "2.0" || !req.method) return;
  const { id, method, params } = req;

  if (method === "notifications/initialized" || id === undefined) return;

  try {
    if (method === "initialize") {
      return send({
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: PROTOCOL_VERSION,
          capabilities: { tools: {} },
          serverInfo: SERVER_INFO
        }
      });
    }
    if (method === "ping") {
      return send({ jsonrpc: "2.0", id, result: {} });
    }
    if (method === "tools/list") {
      return send({ jsonrpc: "2.0", id, result: { tools: TOOLS } });
    }
    if (method === "tools/call") {
      const toolName = params?.name;
      const toolArgs = params?.arguments || {};
      try {
        const output = await dispatchTool(toolName, toolArgs);
        return send({
          jsonrpc: "2.0",
          id,
          result: {
            content: [{ type: "text", text: JSON.stringify(output, null, 2) }],
            isError: false
          }
        });
      } catch (err) {
        return send({
          jsonrpc: "2.0",
          id,
          result: {
            content: [{ type: "text", text: `Error executing ${toolName}: ${err?.message || String(err)}` }],
            isError: true
          }
        });
      }
    }
    send({ jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${method}` } });
  } catch (err) {
    send({ jsonrpc: "2.0", id, error: { code: -32603, message: err?.message || String(err) } });
  }
}

// Run stdio JSON-RPC loop when executed directly
const isMain = process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, "/").split("/").pop());
if (isMain) {
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on("line", line => {
    const trimmed = line.trim();
    if (!trimmed) return;
    try {
      handleMessage(JSON.parse(trimmed));
    } catch {
      send({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } });
    }
  });
}
