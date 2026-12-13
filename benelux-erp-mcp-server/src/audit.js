import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const SENSITIVE_KEY_PATTERN =
  /(email|e-mail|mail|phone|telefoon|mobile|mobiel|iban|bank|bsn|ssn|address|adres|street|straat|postcode|zipcode|city|woonplaats|firstname|lastname|fullname|password|passwd|secret|token|apikey|api_key|authorization|cookie|creditcard|card)/i;

const EMAIL_VALUE_PATTERN = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
const NL_IBAN_PATTERN = /\b[A-Z]{2}\d{2}[A-Z0-9]{10,30}\b/gi;
const PHONE_VALUE_PATTERN = /(\+31|0031|0)[1-9][\s.-]?\d{2,3}[\s.-]?\d{3}[\s.-]?\d{2,4}/g;

/**
 * Generates an irreversible 12-char SHA-256 fingerprint for audit correlation
 * without ever writing the raw Bearer token or JWT to disk.
 */
export function hashTokenFingerprint(rawToken) {
  if (!rawToken || typeof rawToken !== 'string') return 'anonymous';
  return crypto.createHash('sha256').update(rawToken).digest('hex').slice(0, 12);
}

/**
 * Recursively sanitizes tool input arguments for AVG-compliant audit logs.
 * Strips PII keys and masks accidental emails/IBANs/phone numbers in string values.
 */
export function sanitizeArgs(value, depth = 0) {
  if (depth > 4) return '[TRUNCATED_DEPTH]';
  if (value === null || value === undefined) return value;

  if (typeof value === 'string') {
    const masked = value
      .replace(EMAIL_VALUE_PATTERN, '[REDACTED_EMAIL]')
      .replace(NL_IBAN_PATTERN, '[REDACTED_IBAN]')
      .replace(PHONE_VALUE_PATTERN, '[REDACTED_PHONE]');
    return masked.length > 160 ? `${masked.slice(0, 157)}...` : masked;
  }

  if (typeof value === 'number' || typeof value === 'boolean') {
    return value;
  }

  if (Array.isArray(value)) {
    return value.slice(0, 20).map((item) => sanitizeArgs(item, depth + 1));
  }

  if (typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      if (SENSITIVE_KEY_PATTERN.test(k)) {
        out[k] = '[REDACTED_PII]';
      } else {
        out[k] = sanitizeArgs(v, depth + 1);
      }
    }
    return out;
  }

  return String(value);
}

export class AvgAuditLogger {
  constructor(logFilePath) {
    this.logFilePath = path.resolve(logFilePath || './logs/audit.jsonl');
    fs.mkdirSync(path.dirname(this.logFilePath), { recursive: true });
  }

  /**
   * Appends a single structured AVG JSON Lines audit event.
   * NEVER stores raw response payloads or unredacted PII.
   */
  log({
    requestId = crypto.randomUUID(),
    tenantId = 'unknown',
    tokenFingerprint = 'anonymous',
    toolName,
    adapter = 'system',
    mode = 'sandbox',
    args = {},
    durationMs = 0,
    status = 'ok',
    recordCount = null,
    httpStatus = 200,
    errorCode = null,
  }) {
    const entry = {
      timestamp: new Date().toISOString(),
      requestId,
      tenantId,
      tokenFingerprint,
      toolName,
      adapter,
      mode,
      sanitizedArgs: sanitizeArgs(args),
      durationMs: Math.max(0, Math.round(durationMs)),
      status,
      ...(recordCount !== null ? { recordCount } : {}),
      ...(httpStatus !== null ? { httpStatus } : {}),
      ...(errorCode ? { errorCode } : {}),
    };

    const line = `${JSON.stringify(entry)}\n`;
    fs.appendFileSync(this.logFilePath, line, { encoding: 'utf8', mode: 0o600 });
    return entry;
  }
}
