import crypto from 'node:crypto';
import { hashTokenFingerprint } from './audit.js';

export const DEFAULT_SANDBOX_TOKEN = 'mkb-sandbox-demo-token-2026';

/**
 * Constant-time string comparison to avoid timing side-channels on Bearer tokens.
 */
function safeEqual(a, b) {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) {
    // Compare against dummy buffer of equal length to keep timing uniform
    crypto.timingSafeEqual(bufA, bufA);
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Parses configured static Bearer tokens into an array of { token, tenantId }.
 */
export function loadTokenStore(env = process.env, sandboxMode = false) {
  const entries = [];
  const rawMap = (env.MCP_API_TOKENS || '').trim();

  if (rawMap) {
    if (rawMap.startsWith('{')) {
      const parsed = JSON.parse(rawMap);
      for (const [token, tenantId] of Object.entries(parsed)) {
        if (token && tenantId) {
          entries.push({ token: String(token), tenantId: String(tenantId) });
        }
      }
    } else {
      for (const pair of rawMap.split(',')) {
        const trimmed = pair.trim();
        if (!trimmed) continue;
        const idx = trimmed.indexOf(':');
        if (idx > 0) {
          const tenantId = trimmed.slice(0, idx).trim();
          const token = trimmed.slice(idx + 1).trim();
          if (tenantId && token) entries.push({ token, tenantId });
        }
      }
    }
  }

  const singleToken = (env.MCP_BEARER_TOKEN || '').trim();
  if (singleToken) {
    entries.push({
      token: singleToken,
      tenantId: (env.MCP_TENANT_ID || 'nl-mkb-default').trim(),
    });
  }

  if (entries.length === 0 && sandboxMode && !env.OAUTH_JWKS_URI) {
    entries.push({
      token: DEFAULT_SANDBOX_TOKEN,
      tenantId: (env.MCP_TENANT_ID || 'demo-nl-mkb').trim(),
    });
  }

  return entries;
}

/**
 * Creates a Bearer Token + optional OAuth 2.1 JWT authenticator.
 */
export function createAuthenticator(env = process.env, sandboxMode = false) {
  const staticTokens = loadTokenStore(env, sandboxMode);
  const jwksUri = (env.OAUTH_JWKS_URI || '').trim();
  const issuer = (env.OAUTH_ISSUER || '').trim() || undefined;
  const audience = (env.OAUTH_AUDIENCE || '').trim() || undefined;
  const tenantClaim = (env.OAUTH_TENANT_CLAIM || 'tid').trim();

  if (staticTokens.length === 0 && !jwksUri) {
    throw new Error(
      'Security refusal: Set MCP_BEARER_TOKEN, MCP_API_TOKENS, or OAUTH_JWKS_URI when SANDBOX_MODE=false.'
    );
  }

  let jwksGetterPromise = null;
  async function verifyOAuthJwt(token) {
    if (!jwksUri) return null;
    if (!jwksGetterPromise) {
      jwksGetterPromise = import('jose').then(({ createRemoteJWKSet, jwtVerify }) => ({
        jwks: createRemoteJWKSet(new URL(jwksUri)),
        jwtVerify,
      }));
    }
    const { jwks, jwtVerify } = await jwksGetterPromise;
    const { payload } = await jwtVerify(token, jwks, {
      ...(issuer ? { issuer } : {}),
      ...(audience ? { audience } : {}),
    });

    const tenantId = String(payload[tenantClaim] || payload.sub || 'oauth-client');
    const scopes =
      typeof payload.scope === 'string'
        ? payload.scope.split(/\s+/).filter(Boolean)
        : Array.isArray(payload.scp)
          ? payload.scp.map(String)
          : ['mcp:read'];

    return {
      token,
      clientId: String(payload.azp || payload.client_id || payload.sub || tenantId),
      scopes,
      expiresAt: typeof payload.exp === 'number' ? payload.exp : undefined,
      extra: {
        tenantId,
        authMethod: 'oauth2.1-jwt',
        tokenFingerprint: hashTokenFingerprint(token),
      },
    };
  }

  return {
    usingDefaultSandboxToken:
      sandboxMode &&
      !env.MCP_BEARER_TOKEN &&
      !env.MCP_API_TOKENS &&
      !env.OAUTH_JWKS_URI,
    authModes: [
      ...(staticTokens.length > 0 ? ['bearer-token'] : []),
      ...(jwksUri ? ['oauth2.1-jwt'] : []),
    ],
    async authenticate(req) {
      const header = req.headers['authorization'];
      if (!header || typeof header !== 'string') {
        return { ok: false, error: 'Missing Authorization header (expected: Bearer <token>)' };
      }

      const match = /^Bearer\s+(.+)$/i.exec(header.trim());
      if (!match) {
        return { ok: false, error: 'Invalid Authorization scheme (expected: Bearer <token>)' };
      }

      const rawToken = match[1].trim();
      if (!rawToken) {
        return { ok: false, error: 'Empty Bearer token' };
      }

      // 1. Check static constant-time Bearer token store
      for (const entry of staticTokens) {
        if (safeEqual(rawToken, entry.token)) {
          return {
            ok: true,
            authInfo: {
              token: rawToken,
              clientId: entry.tenantId,
              scopes: ['mcp:read'],
              extra: {
                tenantId: entry.tenantId,
                authMethod: 'bearer-token',
                tokenFingerprint: hashTokenFingerprint(rawToken),
              },
            },
          };
        }
      }

      // 2. Fallback to OAuth 2.1 JWT verification if configured
      if (jwksUri && rawToken.split('.').length === 3) {
        try {
          const authInfo = await verifyOAuthJwt(rawToken);
          if (authInfo) return { ok: true, authInfo };
        } catch (err) {
          return { ok: false, error: `OAuth 2.1 JWT verification failed: ${err.message}` };
        }
      }

      return { ok: false, error: 'Invalid or expired Bearer token' };
    },
  };
}

/**
 * Per-token sliding-window rate limiter (memory-bounded).
 */
export class TokenRateLimiter {
  constructor({ maxRequests = 60, windowMs = 60_000 } = {}) {
    this.maxRequests = Math.max(1, Number(maxRequests) || 60);
    this.windowMs = Math.max(1000, Number(windowMs) || 60_000);
    this.buckets = new Map();
  }

  check(tokenFingerprint) {
    const now = Date.now();
    const cutoff = now - this.windowMs;
    const timestamps = (this.buckets.get(tokenFingerprint) || []).filter((ts) => ts > cutoff);

    if (timestamps.length >= this.maxRequests) {
      const oldestInWindow = timestamps[0];
      const resetMs = Math.max(1000, oldestInWindow + this.windowMs - now);
      this.buckets.set(tokenFingerprint, timestamps);
      return {
        allowed: false,
        limit: this.maxRequests,
        remaining: 0,
        resetSeconds: Math.ceil(resetMs / 1000),
      };
    }

    timestamps.push(now);
    this.buckets.set(tokenFingerprint, timestamps);

    // Prevent unbounded growth on long-running servers
    if (this.buckets.size > 5000) {
      for (const [key, list] of this.buckets.entries()) {
        if (list.length === 0 || list[list.length - 1] <= cutoff) {
          this.buckets.delete(key);
        }
      }
    }

    return {
      allowed: true,
      limit: this.maxRequests,
      remaining: Math.max(0, this.maxRequests - timestamps.length),
      resetSeconds: Math.ceil(this.windowMs / 1000),
    };
  }
}
