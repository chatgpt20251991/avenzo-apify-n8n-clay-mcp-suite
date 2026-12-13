import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import crypto from 'node:crypto';
import { performance } from 'node:perf_hooks';
import { fileURLToPath } from 'node:url';

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';

import { AvgAuditLogger } from './audit.js';
import { createAuthenticator, DEFAULT_SANDBOX_TOKEN, TokenRateLimiter } from './auth.js';
import { createBolRetailerAdapter } from './adapters/bol-retailer.js';
import { createAfasProfitAdapter } from './adapters/afas-profit.js';
import { createTeamleaderExactAdapter } from './adapters/teamleader-exact.js';

const SERVER_NAME = 'nl-mkb-mcp-server';
const SERVER_VERSION = '1.0.0';
const MAX_BODY_BYTES = 1024 * 1024; // 1 MB JSON-RPC payload cap

/**
 * Lightweight zero-dependency .env loader (never overwrites existing process.env vars).
 */
function loadDotEnvIfPresent(envPath) {
  if (!fs.existsSync(envPath)) return;
  const raw = fs.readFileSync(envPath, 'utf8');
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx <= 0) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let value = trimmed.slice(eqIdx + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let totalBytes = 0;

    req.on('data', (chunk) => {
      totalBytes += chunk.length;
      if (totalBytes > MAX_BODY_BYTES) {
        req.destroy();
        reject(Object.assign(new Error('Payload too large'), { statusCode: 413 }));
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      if (chunks.length === 0) {
        resolve(undefined);
        return;
      }
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (!raw) {
        resolve(undefined);
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(Object.assign(new Error('Malformed JSON body'), { statusCode: 400 }));
      }
    });

    req.on('error', (err) => reject(err));
  });
}

function sendJson(res, statusCode, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    ...extraHeaders,
  });
  res.end(body);
}

function buildAdapters(env, sandboxMode) {
  const enabledRaw = (env.ENABLED_ADAPTERS || 'bol,afas,crm')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  const enabled = new Set(enabledRaw);

  const adapters = [];
  if (enabled.has('bol') || enabled.has('bol-retailer')) {
    adapters.push(createBolRetailerAdapter({ env, sandboxMode }));
  }
  if (enabled.has('afas') || enabled.has('afas-profit')) {
    adapters.push(createAfasProfitAdapter({ env, sandboxMode }));
  }
  if (enabled.has('crm') || enabled.has('teamleader') || enabled.has('teamleader-exact')) {
    adapters.push(createTeamleaderExactAdapter({ env, sandboxMode }));
  }
  return adapters;
}

function createMcpServerInstance({ adapters, auditLogger }) {
  const server = new McpServer(
    { name: SERVER_NAME, version: SERVER_VERSION },
    { capabilities: { tools: {} } }
  );

  for (const adapter of adapters) {
    for (const tool of adapter.tools) {
      server.registerTool(
        tool.name,
        {
          title: tool.title,
          description: tool.description,
          inputSchema: tool.inputSchema,
          annotations: {
            readOnlyHint: true,
            destructiveHint: false,
            idempotentHint: true,
            openWorldHint: adapter.mode === 'live',
          },
        },
        async (args = {}, extra = {}) => {
          const startedAt = performance.now();
          const authExtra = extra?.authInfo?.extra || {};
          const tenantId = authExtra.tenantId || extra?.authInfo?.clientId || 'unknown';
          const tokenFingerprint = authExtra.tokenFingerprint || 'anonymous';
          const requestId = String(extra?.requestId ?? crypto.randomUUID());

          try {
            const result = await tool.execute(args);
            const durationMs = performance.now() - startedAt;

            auditLogger.log({
              requestId,
              tenantId,
              tokenFingerprint,
              toolName: tool.name,
              adapter: adapter.id,
              mode: adapter.mode,
              args,
              durationMs,
              status: 'ok',
              recordCount: typeof result.recordCount === 'number' ? result.recordCount : null,
              httpStatus: 200,
            });

            return {
              content: [
                {
                  type: 'text',
                  text: JSON.stringify(result.data, null, 2),
                },
              ],
            };
          } catch (err) {
            const durationMs = performance.now() - startedAt;
            const safeMessage =
              err instanceof Error ? err.message : 'Onbekende fout bij ophalen van gegevens';

            auditLogger.log({
              requestId,
              tenantId,
              tokenFingerprint,
              toolName: tool.name,
              adapter: adapter.id,
              mode: adapter.mode,
              args,
              durationMs,
              status: 'error',
              httpStatus: 502,
              errorCode: err?.code || 'ADAPTER_ERROR',
            });

            return {
              isError: true,
              content: [
                {
                  type: 'text',
                  text: JSON.stringify(
                    {
                      error: true,
                      adapter: adapter.id,
                      tool: tool.name,
                      message: safeMessage,
                    },
                    null,
                    2
                  ),
                },
              ],
            };
          }
        }
      );
    }
  }

  return server;
}

export function createMkbMcpApp(env = process.env) {
  const sandboxMode = String(env.SANDBOX_MODE || 'false').toLowerCase() === 'true';
  const statefulSessions = String(env.MCP_STATEFUL_SESSIONS || 'false').toLowerCase() === 'true';
  const enableJsonResponse = String(env.MCP_JSON_RESPONSE ?? 'true').toLowerCase() !== 'false';
  const startedAtMs = Date.now();

  const auditLogger = new AvgAuditLogger(env.AUDIT_LOG_PATH || './logs/audit.jsonl');
  const authenticator = createAuthenticator(env, sandboxMode);
  const rateLimiter = new TokenRateLimiter({
    maxRequests: Number(env.RATE_LIMIT_MAX_REQUESTS) || 60,
    windowMs: Number(env.RATE_LIMIT_WINDOW_MS) || 60_000,
  });
  const adapters = buildAdapters(env, sandboxMode);
  const sessions = new Map(); // Only used when statefulSessions === true

  const allTools = adapters.flatMap((a) => a.tools.map((t) => t.name));

  function buildHealthPayload() {
    const anyLive = adapters.some((a) => a.mode === 'live');
    return {
      status: 'ok',
      service: SERVER_NAME,
      version: SERVER_VERSION,
      mode: sandboxMode ? 'sandbox' : anyLive ? 'live' : 'sandbox-fallback',
      sandboxMode,
      transport: 'streamable-http',
      sessionMode: statefulSessions ? 'stateful' : 'stateless',
      authModes: authenticator.authModes,
      uptimeSeconds: Math.floor((Date.now() - startedAtMs) / 1000),
      toolCount: allTools.length,
      connectors: adapters.map((a) => ({
        id: a.id,
        name: a.name,
        mode: a.mode,
        liveCredentialsConfigured: a.hasLiveCredentials,
        tools: a.tools.map((t) => t.name),
      })),
    };
  }

  const httpServer = http.createServer(async (req, res) => {
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);

    // Common CORS headers for browser-based MCP inspectors / remote clients
    res.setHeader('Access-Control-Allow-Origin', env.CORS_ALLOW_ORIGIN || '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
    res.setHeader(
      'Access-Control-Allow-Headers',
      'Authorization, Content-Type, Accept, Mcp-Session-Id, MCP-Protocol-Version'
    );
    res.setHeader('Access-Control-Expose-Headers', 'Mcp-Session-Id');

    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }

    // 1. Public Health Endpoint (for Docker / Hetzner / Uptime Kuma)
    if (url.pathname === '/health' && req.method === 'GET') {
      sendJson(res, 200, buildHealthPayload());
      return;
    }

    // 2. RFC 9728 OAuth 2.1 Protected Resource Metadata (when OAuth issuer is configured)
    if (url.pathname === '/.well-known/oauth-protected-resource' && req.method === 'GET') {
      sendJson(res, 200, {
        resource: `https://${req.headers.host}/mcp`,
        authorization_servers: env.OAUTH_ISSUER ? [env.OAUTH_ISSUER] : [],
        bearer_methods_supported: ['header'],
        scopes_supported: ['mcp:read'],
      });
      return;
    }

    // 3. Protected Remote Streamable-HTTP MCP Endpoint
    if (url.pathname === '/mcp') {
      // 3a. Bearer Token / OAuth 2.1 validation
      const authResult = await authenticator.authenticate(req);
      if (!authResult.ok) {
        auditLogger.log({
          tenantId: 'unauthenticated',
          tokenFingerprint: 'invalid',
          toolName: 'http:auth',
          adapter: 'security',
          mode: sandboxMode ? 'sandbox' : 'live',
          args: { method: req.method, path: url.pathname },
          durationMs: 0,
          status: 'unauthorized',
          httpStatus: 401,
          errorCode: 'UNAUTHORIZED',
        });

        sendJson(
          res,
          401,
          {
            jsonrpc: '2.0',
            error: {
              code: -32001,
              message: `Unauthorized: ${authResult.error}`,
            },
            id: null,
          },
          {
            'WWW-Authenticate': 'Bearer realm="nl-mkb-mcp", error="invalid_token"',
          }
        );
        return;
      }

      const { authInfo } = authResult;
      const { tenantId, tokenFingerprint } = authInfo.extra;

      // 3b. Per-Token Rate Limiting
      const rate = rateLimiter.check(tokenFingerprint);
      res.setHeader('X-RateLimit-Limit', String(rate.limit));
      res.setHeader('X-RateLimit-Remaining', String(rate.remaining));
      res.setHeader('X-RateLimit-Reset', String(rate.resetSeconds));

      if (!rate.allowed) {
        auditLogger.log({
          tenantId,
          tokenFingerprint,
          toolName: 'http:rate_limit',
          adapter: 'security',
          mode: sandboxMode ? 'sandbox' : 'live',
          args: { method: req.method, path: url.pathname },
          durationMs: 0,
          status: 'rate_limited',
          httpStatus: 429,
          errorCode: 'RATE_LIMIT_EXCEEDED',
        });

        sendJson(
          res,
          429,
          {
            jsonrpc: '2.0',
            error: {
              code: -32002,
              message: 'Rate limit exceeded. Please retry later.',
            },
            id: null,
          },
          { 'Retry-After': String(rate.resetSeconds) }
        );
        return;
      }

      // Attach verified AuthInfo so MCP SDK passes it into tool handlers via extra.authInfo
      req.auth = authInfo;

      try {
        if (!statefulSessions) {
          // Stateless Streamable HTTP Mode
          if (req.method !== 'POST') {
            sendJson(
              res,
              405,
              {
                jsonrpc: '2.0',
                error: {
                  code: -32000,
                  message: 'Method Not Allowed: stateless Streamable HTTP accepts POST /mcp.',
                },
                id: null,
              },
              { Allow: 'POST, OPTIONS' }
            );
            return;
          }

          const parsedBody = await readJsonBody(req);
          const mcpServer = createMcpServerInstance({ adapters, auditLogger });
          const transport = new StreamableHTTPServerTransport({
            sessionIdGenerator: undefined,
            enableJsonResponse,
          });

          res.on('close', () => {
            transport.close().catch(() => {});
            mcpServer.close().catch(() => {});
          });

          await mcpServer.connect(transport);
          await transport.handleRequest(req, res, parsedBody);
          return;
        }

        // Stateful Session Mode (when MCP_STATEFUL_SESSIONS=true)
        const sessionIdHeader = req.headers['mcp-session-id'];
        const sessionId = Array.isArray(sessionIdHeader) ? sessionIdHeader[0] : sessionIdHeader;

        if (sessionId && sessions.has(sessionId)) {
          const entry = sessions.get(sessionId);
          if (entry.tenantId !== tenantId) {
            sendJson(res, 403, {
              jsonrpc: '2.0',
              error: { code: -32003, message: 'Forbidden: session belongs to a different tenant.' },
              id: null,
            });
            return;
          }
          const parsedBody = req.method === 'POST' ? await readJsonBody(req) : undefined;
          await entry.transport.handleRequest(req, res, parsedBody);
          return;
        }

        if (req.method === 'POST' && !sessionId) {
          const parsedBody = await readJsonBody(req);
          const mcpServer = createMcpServerInstance({ adapters, auditLogger });
          const transport = new StreamableHTTPServerTransport({
            sessionIdGenerator: () => crypto.randomUUID(),
            enableJsonResponse,
            onsessioninitialized: (newSessionId) => {
              sessions.set(newSessionId, { server: mcpServer, transport, tenantId });
            },
            onsessionclosed: (closedSessionId) => {
              sessions.delete(closedSessionId);
            },
          });
          transport.onclose = () => {
            if (transport.sessionId) sessions.delete(transport.sessionId);
          };
          await mcpServer.connect(transport);
          await transport.handleRequest(req, res, parsedBody);
          return;
        }

        sendJson(res, 400, {
          jsonrpc: '2.0',
          error: { code: -32000, message: 'Bad Request: missing or unknown Mcp-Session-Id.' },
          id: null,
        });
      } catch (err) {
        const statusCode = err?.statusCode || 500;
        if (!res.headersSent) {
          sendJson(res, statusCode, {
            jsonrpc: '2.0',
            error: {
              code: -32603,
              message: err instanceof Error ? err.message : 'Internal server error',
            },
            id: null,
          });
        }
      }
      return;
    }

    // 4. Not Found
    sendJson(res, 404, {
      error: 'Not Found',
      endpoints: ['GET /health', 'POST /mcp'],
    });
  });

  return {
    httpServer,
    adapters,
    auditLogger,
    authenticator,
    sandboxMode,
    statefulSessions,
    buildHealthPayload,
  };
}

export async function startServer(env = process.env) {
  const app = createMkbMcpApp(env);
  const port = env.PORT !== undefined && env.PORT !== '' ? Number(env.PORT) : 3333;
  const host = env.HOST || '0.0.0.0';

  await new Promise((resolve, reject) => {
    app.httpServer.once('error', reject);
    app.httpServer.listen(port, host, () => resolve());
  });

  const addr = app.httpServer.address();
  const actualPort = typeof addr === 'object' && addr ? addr.port : port;
  const health = app.buildHealthPayload();

  console.log(
    `[nl-mkb-mcp] Listening on http://${host}:${actualPort} | mode=${health.mode} | session=${health.sessionMode} | tools=${health.toolCount}`
  );
  if (app.authenticator.usingDefaultSandboxToken) {
    console.log(
      `[nl-mkb-mcp] SANDBOX DEMO TOKEN ACTIVE: Bearer ${DEFAULT_SANDBOX_TOKEN} (set MCP_BEARER_TOKEN in production!)`
    );
  }

  return { ...app, port: actualPort, host };
}

// Run directly when executed as main entry point (case-insensitive safe on Windows)
const __filename = fileURLToPath(import.meta.url);
const normalizeEntryPath = (p) =>
  process.platform === 'win32' ? path.resolve(p).toLowerCase() : path.resolve(p);
if (process.argv[1] && normalizeEntryPath(process.argv[1]) === normalizeEntryPath(__filename)) {
  const projectRoot = path.resolve(path.dirname(__filename), '..');
  loadDotEnvIfPresent(path.join(projectRoot, '.env'));

  startServer(process.env).catch((err) => {
    console.error('[nl-mkb-mcp] Fatal startup error:', err.message);
    process.exit(1);
  });
}
