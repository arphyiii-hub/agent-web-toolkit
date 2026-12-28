"""Enrich & score B2B prospect domains with DomainTrust (DNS/DMARC/RDAP) + SiteIntel (tech stack & llms.txt)."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "sdk" / "python"))
from agent_web_toolkit import AgentWebClient

client = AgentWebClient()
for domain in ["stripe.com", "cloudflare.com", "github.com"]:
    trust = client.domaintrust(domain)
    intel = client.siteintel(f"https://{domain}")
    print(
        f"{domain:16s} | Grade={trust['deliverability_grade']:2s} ({trust['email_security_score_100']}/100)"
        f" | Mail={trust['lead_classification']['email_provider']:16s}"
        f" | Age={trust['registration_rdap'].get('domain_age_days')}d"
        f" | llms.txt={intel['ai_readiness']['has_llms_txt']}"
        f" | Tech={[t['name'] for t in intel['tech_stack'][:4]]}"
    )
