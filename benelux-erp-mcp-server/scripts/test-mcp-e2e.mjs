import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');

const TEST_PORT = Number(process.env.E2E_PORT || 3457);
const BASE_URL = `http://127.0.0.1:${TEST_PORT}`;
const TEST_TOKEN = 'e2e-nl-mkb-secret-token-98765';
const TEST_TENANT = 'acme-nl-mkb-bv';
const AUDIT_LOG_PATH = path.join(PROJECT_ROOT, 'logs', 'audit.jsonl');

const EXPECTED_TOOLS = [
  'bol_get_open_orders',
  'bol_get_returns_analysis',
  'bol_get_low_stock_offers',
  'afas_get_overdue_invoices',
  'afas_get_customer_margin_report',
  'afas_get_project_hours',
  'crm_get_open_deals',
  'crm_get_unpaid_invoices',
  'crm_get_top_clients',
];

async function waitForHealth(url, serverProc, timeoutMs = 60_000) {
  const deadline = Date.now() + timeoutMs;
  let lastError = null;
  let earlyExit = null;
  serverProc.once('exit', (code, signal) => {
    earlyExit = `Server exited early with code=${code} signal=${signal}`;
  });
  while (Date.now() < deadline) {
    if (earlyExit) throw new Error(earlyExit);
    try {
      const resp = await fetch(`${url}/health`);
      if (resp.ok) return resp;
    } catch (err) {
      lastError = err;
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Server did not become healthy within ${timeoutMs}ms: ${lastError?.message || 'timeout'}`);
}

async function main() {
  // Start with a fresh audit log so assertions verify this exact E2E run cleanly
  fs.mkdirSync(path.dirname(AUDIT_LOG_PATH), { recursive: true });
  if (fs.existsSync(AUDIT_LOG_PATH)) {
    fs.unlinkSync(AUDIT_LOG_PATH);
  }

  console.log(`[e2e] Starting src/server.mjs in SANDBOX_MODE=true on ${BASE_URL}...`);
  const serverProc = spawn(process.execPath, [path.join(PROJECT_ROOT, 'src', 'server.mjs')], {
    cwd: PROJECT_ROOT,
    env: {
      ...process.env,
      PORT: String(TEST_PORT),
      HOST: '127.0.0.1',
      SANDBOX_MODE: 'true',
      MCP_BEARER_TOKEN: TEST_TOKEN,
      MCP_TENANT_ID: TEST_TENANT,
      AUDIT_LOG_PATH,
      RATE_LIMIT_MAX_REQUESTS: '30',
      RATE_LIMIT_WINDOW_MS: '60000',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  let stderrLogs = '';
  serverProc.stdout.on('data', (d) => process.stdout.write(`[server] ${d}`));
  serverProc.stderr.on('data', (d) => {
    stderrLogs += d.toString();
    process.stderr.write(`[server:err] ${d}`);
  });

  let mcpClient = null;
  try {
    // -------------------------------------------------------------------------
    // 1. Verify GET /health -> HTTP 200
    // -------------------------------------------------------------------------
    const healthResp = await waitForHealth(BASE_URL, serverProc, 60_000);
    assert.equal(healthResp.status, 200, 'GET /health must return HTTP 200');
    const health = await healthResp.json();
    assert.equal(health.status, 'ok');
    assert.equal(health.mode, 'sandbox');
    assert.equal(health.toolCount, 9);
    assert.deepEqual(
      health.connectors.map((c) => c.id),
      ['bol-retailer', 'afas-profit', 'teamleader-exact']
    );
    console.log(
      `[e2e] PASS 1/5: GET /health -> 200 (mode=${health.mode}, connectors=${health.connectors.length}, tools=${health.toolCount})`
    );

    // -------------------------------------------------------------------------
    // 2. Verify unauthenticated POST /mcp -> HTTP 401 rejected
    // -------------------------------------------------------------------------
    const noAuthResp = await fetch(`${BASE_URL}/mcp`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json, text/event-stream',
      },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list', params: {} }),
    });
    assert.equal(noAuthResp.status, 401, 'Missing Authorization header must be rejected with HTTP 401');
    assert.ok(
      (noAuthResp.headers.get('www-authenticate') || '').toLowerCase().includes('bearer'),
      '401 response must include WWW-Authenticate: Bearer header'
    );

    const wrongAuthResp = await fetch(`${BASE_URL}/mcp`, {
      method: 'POST',
      headers: {
        Authorization: 'Bearer invalid-wrong-token',
        'Content-Type': 'application/json',
        Accept: 'application/json, text/event-stream',
      },
      body: JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} }),
    });
    assert.equal(wrongAuthResp.status, 401, 'Wrong Bearer token must be rejected with HTTP 401');
    console.log('[e2e] PASS 2/5: Unauthenticated & invalid-token POST /mcp -> HTTP 401 rejected');

    // -------------------------------------------------------------------------
    // 3. Authenticated MCP initialize + tools/list via official MCP SDK Client
    // -------------------------------------------------------------------------
    const transport = new StreamableHTTPClientTransport(new URL(`${BASE_URL}/mcp`), {
      requestInit: {
        headers: {
          Authorization: `Bearer ${TEST_TOKEN}`,
        },
      },
    });
    mcpClient = new Client({ name: 'nl-mkb-e2e-verifier', version: '1.0.0' });
    await mcpClient.connect(transport);

    const listed = await mcpClient.listTools();
    const listedNames = listed.tools.map((t) => t.name);
    assert.equal(listedNames.length, 9, `Expected 9 tools, got ${listedNames.length}`);
    for (const expected of EXPECTED_TOOLS) {
      assert.ok(listedNames.includes(expected), `Missing expected MCP tool: ${expected}`);
    }
    for (const t of listed.tools) {
      assert.equal(t.annotations?.readOnlyHint, true, `Tool ${t.name} must declare readOnlyHint=true`);
    }
    console.log(`[e2e] PASS 3/5: Authenticated MCP initialize + tools/list -> all ${listedNames.length} NL MKB tools verified`);

    // -------------------------------------------------------------------------
    // 4. Real tools/call across all 3 Dutch MKB adapters
    // -------------------------------------------------------------------------
    const bolCall = await mcpClient.callTool({
      name: 'bol_get_returns_analysis',
      arguments: { days: 30, handled: 'ALL' },
    });
    assert.ok(!bolCall.isError, 'bol_get_returns_analysis must succeed');
    const bolData = JSON.parse(bolCall.content[0].text);
    assert.equal(bolData.source, 'bol-retailer-api-v10');
    assert.ok(bolData.summary.totalReturnedValueEur > 0);
    assert.ok(bolData.topProblemSkus.length > 0);
    assert.ok(bolData.recommendedActionsNl.length >= 3);

    const afasCall = await mcpClient.callTool({
      name: 'afas_get_overdue_invoices',
      arguments: { minDaysOverdue: 10, limit: 10 },
    });
    assert.ok(!afasCall.isError, 'afas_get_overdue_invoices must succeed');
    const afasData = JSON.parse(afasCall.content[0].text);
    assert.equal(afasData.source, 'afas-profit-rest');
    assert.ok(afasData.summary.totalOverdueEur > 0);
    assert.ok(afasData.invoices.length >= 3);

    const crmCall = await mcpClient.callTool({
      name: 'crm_get_open_deals',
      arguments: { minProbability: 50, limit: 10 },
    });
    assert.ok(!crmCall.isError, 'crm_get_open_deals must succeed');
    const crmData = JSON.parse(crmCall.content[0].text);
    assert.equal(crmData.source, 'teamleader-focus-api-v2');
    assert.ok(crmData.summary.weightedPipelineEur > 0);
    assert.ok(crmData.deals.length >= 3);

    console.log(
      `[e2e] PASS 4/5: tools/call results verified:\n` +
        `  - bol_get_returns_analysis: ${bolData.summary.returnEventsCount} returns, EUR ${bolData.summary.totalReturnedValueEur} value, EUR ${bolData.summary.totalLogisticsLossEur} loss\n` +
        `  - afas_get_overdue_invoices: ${afasData.summary.overdueInvoiceCount} overdue (>=10d), EUR ${afasData.summary.totalOverdueEur} open\n` +
        `  - crm_get_open_deals: ${crmData.summary.openDealCount} deals (>=50%), EUR ${crmData.summary.weightedPipelineEur} weighted pipeline`
    );

    // -------------------------------------------------------------------------
    // 5. Verify Structured AVG Audit Log (logs/audit.jsonl)
    // -------------------------------------------------------------------------
    assert.ok(fs.existsSync(AUDIT_LOG_PATH), 'logs/audit.jsonl must exist');
    const rawAudit = fs.readFileSync(AUDIT_LOG_PATH, 'utf8');
    assert.ok(!rawAudit.includes(TEST_TOKEN), 'SECURITY: Raw Bearer token must NEVER appear in audit.jsonl!');
    assert.ok(!rawAudit.includes('Ergonomische Bureaustoel'), 'AVG: Raw tool output payload must NEVER appear in audit.jsonl!');

    const auditLines = rawAudit
      .trim()
      .split(/\r?\n/)
      .filter(Boolean)
      .map((line) => JSON.parse(line));

    const unauthorizedLogs = auditLines.filter((e) => e.status === 'unauthorized' && e.httpStatus === 401);
    assert.ok(unauthorizedLogs.length >= 2, 'Both 401 rejections must be logged in audit.jsonl');

    for (const toolName of ['bol_get_returns_analysis', 'afas_get_overdue_invoices', 'crm_get_open_deals']) {
      const entry = auditLines.find((e) => e.toolName === toolName && e.status === 'ok');
      assert.ok(entry, `Audit log missing ok entry for ${toolName}`);
      assert.equal(entry.tenantId, TEST_TENANT);
      assert.ok(entry.tokenFingerprint && entry.tokenFingerprint.length === 12);
      assert.equal(typeof entry.durationMs, 'number');
      assert.ok(entry.recordCount > 0);
    }

    console.log(
      `[e2e] PASS 5/5: logs/audit.jsonl verified (${auditLines.length} structured AVG events, zero raw tokens/PII payloads)`
    );
    console.log('\n[e2e] ALL 5 E2E CHECKS PASSED SUCCESSFULLY!');
  } finally {
    if (mcpClient) {
      await mcpClient.close().catch(() => {});
    }
    if (!serverProc.killed) {
      serverProc.kill('SIGTERM');
    }
    if (stderrLogs.trim()) {
      console.error('[e2e] Server stderr summary:', stderrLogs.trim());
    }
  }
}

main().catch((err) => {
  console.error('[e2e] FAILED:', err);
  process.exit(1);
});
