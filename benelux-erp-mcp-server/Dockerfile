# ==============================================================================
# NL MKB Remote Streamable-HTTP MCP Server — Production Dockerfile (EU Ready)
# ==============================================================================
FROM node:22-alpine

ENV NODE_ENV=production \
    PORT=3333 \
    HOST=0.0.0.0 \
    SANDBOX_MODE=false \
    AUDIT_LOG_PATH=/app/logs/audit.jsonl

WORKDIR /app

# Copy manifests first for optimal Docker layer caching
COPY package.json package-lock.json* ./
RUN npm ci --omit=dev --no-audit --no-fund || npm install --omit=dev --no-audit --no-fund

# Copy application source
COPY src ./src

# Prepare non-root runtime & persistent AVG audit log directory
RUN mkdir -p /app/logs \
    && chown -R node:node /app

USER node

EXPOSE 3333

VOLUME ["/app/logs"]

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:${PORT}/health || exit 1

CMD ["node", "src/server.mjs"]
