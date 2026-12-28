/**
 * Agent Web Toolkit — Zero-Dependency JavaScript / Node.js 18+ SDK
 * Supports both RapidAPI Hub (instant REST edge calls) and Apify Store (bulk Pay-Per-Event runs).
 */

export const RAPIDAPI_HOSTS = {
  cleanweb: "cleanweb-ai-webpage-to-markdown-rag-chunker.p.rapidapi.com",
  tablesnap: "tablesnap-webpage-html-table-to-json-csv.p.rapidapi.com",
  sec: "sec-edgar-financials-filings-intelligence.p.rapidapi.com",
  siteintel: "siteintel-website-tech-stack-ai-readiness.p.rapidapi.com",
  depguard: "depguard-package-cve-security-registry-intelligence.p.rapidapi.com",
  domaintrust: "domaintrust-dns-spf-dmarc-deliverability-rdap-age.p.rapidapi.com"
};

export const APIFY_ACTORS = {
  cleanweb: "arphyiii~cleanweb-ai-markdown-mcp",
  sec: "arphyiii~sec-edgar-financials-mcp",
  siteintel: "arphyiii~siteintel-techstack-leads-mcp",
  depguard: "arphyiii~depguard-cve-audit-mcp",
  domaintrust: "arphyiii~domaintrust-dns-rdap-mcp"
};

export class AgentWebClient {
  constructor({ rapidApiKey = "", apifyToken = "" } = {}) {
    this.rapidApiKey = rapidApiKey || process.env.RAPIDAPI_KEY || "";
    this.apifyToken = apifyToken || process.env.APIFY_TOKEN || "";
  }

  async _rapidGet(hostKey, path, params = {}) {
    if (!this.rapidApiKey) {
      throw new Error("Missing RAPIDAPI_KEY. Get a free tier key at https://rapidapi.com/arphyiiihub or set APIFY_TOKEN for Apify runs.");
    }
    const host = RAPIDAPI_HOSTS[hostKey];
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== null && v !== "") qs.set(k, String(v));
    }
    const url = `https://${host}${path}${qs.toString() ? "?" + qs.toString() : ""}`;
    const resp = await fetch(url, {
      headers: {
        "X-RapidAPI-Key": this.rapidApiKey,
        "X-RapidAPI-Host": host
      }
    });
    const text = await resp.text();
    let data = null;
    try { data = JSON.parse(text); } catch {}
    if (!resp.ok) {
      throw new Error(`RapidAPI ${hostKey} HTTP ${resp.status}: ${data?.message || data?.error?.message || text.slice(0, 240)}`);
    }
    return data;
  }

  async runApifyActor(actorKey, input) {
    if (!this.apifyToken) {
      throw new Error("Missing APIFY_TOKEN. Get a token at https://console.apify.com/settings/integrations");
    }
    const actorId = APIFY_ACTORS[actorKey] || actorKey;
    const url = `https://api.apify.com/v2/acts/${encodeURIComponent(actorId)}/run-sync-get-dataset-items?token=${encodeURIComponent(this.apifyToken)}`;
    const resp = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input)
    });
    const text = await resp.text();
    let data = null;
    try { data = JSON.parse(text); } catch {}
    if (!resp.ok) throw new Error(`Apify ${actorId} HTTP ${resp.status}: ${text.slice(0, 240)}`);
    return data;
  }

  async cleanWeb({ url, include_links = true, include_images = false, include_frontmatter = true, max_tokens = 0, chunk_tokens = 0 }) {
    if (this.rapidApiKey) {
      return this._rapidGet("cleanweb", "/v1/cleanweb", { url, include_links, include_images, include_frontmatter, max_tokens, chunk_tokens });
    }
    if (this.apifyToken) {
      const items = await this.runApifyActor("cleanweb", {
        startUrls: [{ url }], includeLinks: include_links, includeImages: include_images,
        includeFrontmatter: include_frontmatter, maxTokens: max_tokens, chunkTokens: chunk_tokens
      });
      return items[0] || null;
    }
    throw new Error("Set RAPIDAPI_KEY or APIFY_TOKEN before calling cleanWeb().");
  }

  async tableSnap({ url, table_index = -1, auto_type = true, include_csv = true, include_markdown = true, max_rows = 200 }) {
    return this._rapidGet("tablesnap", "/v1/tablesnap", { url, table_index, auto_type, include_csv, include_markdown, max_rows });
  }

  async secFinancials({ ticker, forms = "10-K,10-Q", limit = 6 }) {
    if (this.rapidApiKey) return this._rapidGet("sec", "/v1/sec/company", { ticker, forms, limit });
    if (this.apifyToken) {
      const items = await this.runApifyActor("sec", { tickers: [ticker], financialForms: forms.split(","), periodsLimit: limit });
      return items[0] || null;
    }
    throw new Error("Set RAPIDAPI_KEY or APIFY_TOKEN before calling secFinancials().");
  }

  async secFilings({ ticker, form_types = "10-K,10-Q,8-K,4", limit = 10 }) {
    if (this.rapidApiKey) return this._rapidGet("sec", "/v1/sec/filings", { ticker, form_types, limit });
    if (this.apifyToken) {
      const items = await this.runApifyActor("sec", { tickers: [ticker], filingTypes: form_types.split(","), filingsLimit: limit });
      return items[0] || null;
    }
    throw new Error("Set RAPIDAPI_KEY or APIFY_TOKEN before calling secFilings().");
  }

  async siteIntel({ url, check_ai_files = true }) {
    if (this.rapidApiKey) return this._rapidGet("siteintel", "/v1/siteintel", { url, check_ai_files });
    if (this.apifyToken) {
      const items = await this.runApifyActor("siteintel", { urls: [url], checkAiFiles: check_ai_files });
      return items[0] || null;
    }
    throw new Error("Set RAPIDAPI_KEY or APIFY_TOKEN before calling siteIntel().");
  }

  async depGuard({ package_name, ecosystem = "npm", version = "" }) {
    if (this.rapidApiKey) return this._rapidGet("depguard", "/v1/depguard", { package_name, ecosystem, version });
    if (this.apifyToken) {
      const spec = `${ecosystem}:${package_name}${version ? "@" + version : ""}`;
      const items = await this.runApifyActor("depguard", { packages: [spec] });
      return items[0] || null;
    }
    throw new Error("Set RAPIDAPI_KEY or APIFY_TOKEN before calling depGuard().");
  }

  async domainTrust({ domain, include_rdap = true }) {
    if (this.rapidApiKey) return this._rapidGet("domaintrust", "/v1/domaintrust", { domain, include_rdap });
    if (this.apifyToken) {
      const items = await this.runApifyActor("domaintrust", { domains: [domain], includeRdap: include_rdap });
      return items[0] || null;
    }
    throw new Error("Set RAPIDAPI_KEY or APIFY_TOKEN before calling domainTrust().");
  }
}
