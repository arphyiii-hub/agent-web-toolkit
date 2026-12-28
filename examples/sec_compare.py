"""Compare latest US SEC EDGAR XBRL revenue & net income across multiple tickers."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "sdk" / "python"))
from agent_web_toolkit import AgentWebClient

client = AgentWebClient()
for ticker in ["NVDA", "AAPL", "MSFT"]:
    data = client.sec_financials(ticker, limit=2)
    snap = data["latest_snapshot"]
    rev = snap["revenue"]["value"] / 1e9 if snap.get("revenue") else 0
    ni = snap["net_income"]["value"] / 1e9 if snap.get("net_income") else 0
    end = snap["revenue"]["period_end"] if snap.get("revenue") else "n/a"
    print(f"{ticker:5s} ({data['company']['name']}): Revenue=${rev:,.2f}B | Net Income=${ni:,.2f}B | Period={end}")
