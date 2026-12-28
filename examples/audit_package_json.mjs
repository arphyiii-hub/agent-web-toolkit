import fs from "node:fs";
import { AgentWebClient } from "../sdk/js/index.mjs";

const client = new AgentWebClient();
const pkg = JSON.parse(fs.readFileSync(process.argv[2] || "./package.json", "utf8"));
const deps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };

console.log(`Auditing ${Object.keys(deps).length} npm dependencies via DepGuard...`);
for (const [name, version] of Object.entries(deps)) {
  const report = await client.depGuard({ package_name: name, ecosystem: "npm", version });
  console.log(`${name}@${version} -> ${report.verdict} (risk=${report.risk_score_100}, CVEs=${report.security_summary?.total_vulnerabilities}, latest=${report.recommended_version})`);
}
