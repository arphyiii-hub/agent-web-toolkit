"""Agent Web Toolkit — Zero-Dependency Python 3.9+ SDK.

Supports both RapidAPI Hub (low-latency single REST calls) and Apify Store (bulk Pay-Per-Event runs).
"""
from __future__ import annotations

import json
import os
import urllib.parse
import urllib.request
from typing import Any, Dict, List, Optional

RAPIDAPI_HOSTS = {
    "cleanweb": "cleanweb-ai-webpage-to-markdown-rag-chunker.p.rapidapi.com",
    "tablesnap": "tablesnap-webpage-html-table-to-json-csv.p.rapidapi.com",
    "sec": "sec-edgar-financials-filings-intelligence.p.rapidapi.com",
    "siteintel": "siteintel-website-tech-stack-ai-readiness.p.rapidapi.com",
    "depguard": "depguard-package-cve-security-registry-intelligence.p.rapidapi.com",
    "domaintrust": "domaintrust-dns-spf-dmarc-deliverability-rdap-age.p.rapidapi.com",
}

APIFY_ACTORS = {
    "cleanweb": "arphyiii~cleanweb-ai-markdown-mcp",
    "sec": "arphyiii~sec-edgar-financials-mcp",
    "siteintel": "arphyiii~siteintel-techstack-leads-mcp",
    "depguard": "arphyiii~depguard-cve-audit-mcp",
    "domaintrust": "arphyiii~domaintrust-dns-rdap-mcp",
}


class AgentWebClient:
    def __init__(self, rapidapi_key: Optional[str] = None, apify_token: Optional[str] = None, timeout: int = 30):
        self.rapidapi_key = rapidapi_key or os.getenv("RAPIDAPI_KEY", "")
        self.apify_token = apify_token or os.getenv("APIFY_TOKEN", "")
        self.timeout = timeout

    def _rapid_get(self, host_key: str, path: str, params: Dict[str, Any]) -> Dict[str, Any]:
        if not self.rapidapi_key:
            raise ValueError("Missing RAPIDAPI_KEY. Subscribe on RapidAPI Hub (free tier available) or pass apify_token.")
        host = RAPIDAPI_HOSTS[host_key]
        clean_params = {k: str(v).lower() if isinstance(v, bool) else str(v) for k, v in params.items() if v is not None and v != ""}
        qs = urllib.parse.urlencode(clean_params)
        url = f"https://{host}{path}" + (f"?{qs}" if qs else "")
        req = urllib.request.Request(
            url,
            headers={
                "X-RapidAPI-Key": self.rapidapi_key,
                "X-RapidAPI-Host": host,
                "Accept": "application/json",
            },
        )
        with urllib.request.urlopen(req, timeout=self.timeout) as resp:
            return json.loads(resp.read().decode("utf-8"))

    def run_apify_actor(self, actor_key: str, payload: Dict[str, Any]) -> List[Dict[str, Any]]:
        if not self.apify_token:
            raise ValueError("Missing APIFY_TOKEN. Create one at https://console.apify.com/settings/integrations")
        actor_id = APIFY_ACTORS.get(actor_key, actor_key)
        url = f"https://api.apify.com/v2/acts/{urllib.parse.quote(actor_id)}/run-sync-get-dataset-items?token={urllib.parse.quote(self.apify_token)}"
        req = urllib.request.Request(
            url,
            data=json.dumps(payload).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=120) as resp:
            return json.loads(resp.read().decode("utf-8"))

    def cleanweb(self, url: str, include_links: bool = True, include_frontmatter: bool = True, chunk_tokens: int = 0) -> Dict[str, Any]:
        return self._rapid_get("cleanweb", "/v1/cleanweb", {
            "url": url, "include_links": include_links, "include_frontmatter": include_frontmatter, "chunk_tokens": chunk_tokens
        })

    def tablesnap(self, url: str, table_index: int = -1, auto_type: bool = True, max_rows: int = 200) -> Dict[str, Any]:
        return self._rapid_get("tablesnap", "/v1/tablesnap", {
            "url": url, "table_index": table_index, "auto_type": auto_type, "max_rows": max_rows
        })

    def sec_financials(self, ticker: str, forms: str = "10-K,10-Q", limit: int = 6) -> Dict[str, Any]:
        return self._rapid_get("sec", "/v1/sec/company", {"ticker": ticker, "forms": forms, "limit": limit})

    def sec_filings(self, ticker: str, form_types: str = "10-K,10-Q,8-K,4", limit: int = 10) -> Dict[str, Any]:
        return self._rapid_get("sec", "/v1/sec/filings", {"ticker": ticker, "form_types": form_types, "limit": limit})

    def siteintel(self, url: str, check_ai_files: bool = True) -> Dict[str, Any]:
        return self._rapid_get("siteintel", "/v1/siteintel", {"url": url, "check_ai_files": check_ai_files})

    def depguard(self, package_name: str, ecosystem: str = "npm", version: str = "") -> Dict[str, Any]:
        return self._rapid_get("depguard", "/v1/depguard", {"package_name": package_name, "ecosystem": ecosystem, "version": version})

    def domaintrust(self, domain: str, include_rdap: bool = True) -> Dict[str, Any]:
        return self._rapid_get("domaintrust", "/v1/domaintrust", {"domain": domain, "include_rdap": include_rdap})
