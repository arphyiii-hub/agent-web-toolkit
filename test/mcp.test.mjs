import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serverPath = path.resolve(__dirname, "../mcp-server/index.mjs");

function runMcpSession(messages) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [serverPath], {
      env: { ...process.env, RAPIDAPI_KEY: "", APIFY_TOKEN: "" },
      stdio: ["pipe", "pipe", "pipe"]
    });
    const responses = [];
    let stderr = "";
    child.stdout.setEncoding("utf8");
    child.stderr.setEncoding("utf8");
    child.stderr.on("data", d => (stderr += d));
    child.stdout.on("data", chunk => {
      for (const line of chunk.split(/\r?\n/).filter(Boolean)) {
        responses.push(JSON.parse(line));
      }
    });
    child.on("error", reject);
    child.on("close", code => resolve({ code, responses, stderr }));

    for (const m of messages) child.stdin.write(JSON.stringify(m) + "\n");
    child.stdin.end();
  });
}

const { code, responses, stderr } = await runMcpSession([
  { jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2024-11-05", clientInfo: { name: "test", version: "1.0" }, capabilities: {} } },
  { jsonrpc: "2.0", method: "notifications/initialized" },
  { jsonrpc: "2.0", id: 2, method: "tools/list", params: {} },
  { jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "depguard_audit", arguments: { package_name: "lodash" } } }
]);

assert.equal(code, 0, `Server exited with code ${code}: ${stderr}`);
assert.equal(responses.length, 3, `Expected 3 JSON-RPC responses, got ${responses.length}`);
assert.equal(responses[0].result.serverInfo.name, "agent-web-toolkit");

const tools = responses[1].result.tools;
assert.equal(tools.length, 7, `Expected 7 MCP tools, got ${tools.length}`);
const names = tools.map(t => t.name);
for (const expected of ["cleanweb_extract", "tablesnap_extract", "sec_edgar_financials", "sec_edgar_filings", "siteintel_analyze", "depguard_audit", "domaintrust_audit"]) {
  assert.ok(names.includes(expected), `Missing tool ${expected}`);
}

// Missing key returns graceful MCP isError=true tool result (never crashes server!)
assert.equal(responses[2].result.isError, true);
assert.match(responses[2].result.content[0].text, /RAPIDAPI_KEY|APIFY_TOKEN/);

console.log(`PASS: MCP stdio server verified cleanly (${tools.length} tools, JSON-RPC 2.0 compliant, graceful auth error).`);
