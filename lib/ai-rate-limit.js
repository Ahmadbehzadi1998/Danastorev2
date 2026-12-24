'use strict';

const crypto = require('node:crypto');
const buckets = new Map();

function getClientKey(req) {
  const headers = req && req.headers || {};
  // Prefer the platform-provided single-client header. Otherwise use the last
  // appended proxy address, never the client-controlled first X-Forwarded-For value.
  const forwarded = String(headers['x-forwarded-for'] || '').split(',').map((value) => value.trim()).filter(Boolean);
  const raw = String(headers['x-real-ip'] || forwarded[forwarded.length - 1] || (req && req.socket && req.socket.remoteAddress) || 'unknown').trim();
  return crypto.createHash('sha256').update(raw).digest('hex').slice(0, 32);
}

async function rateLimit(req, scope, maximum, windowSeconds) {
  const keyHash = getClientKey(req);
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || '';
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || '';
  const redisKey = 'dana:ai:' + scope + ':' + keyHash;

  if (Boolean(redisUrl) !== Boolean(redisToken)) return 'unavailable';
  if (redisUrl && redisToken) {
    try {
      const parsed = new URL(redisUrl);
      if (parsed.protocol !== 'https:') return 'unavailable';
      const response = await fetch(redisUrl.replace(/\/+$/, '') + '/pipeline', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + redisToken, 'Content-Type': 'application/json' },
        body: JSON.stringify([['INCR', redisKey], ['EXPIRE', redisKey, windowSeconds, 'NX']]),
        cache: 'no-store',
        signal: AbortSignal.timeout(4000)
      });
      if (!response.ok) return 'unavailable';
      const result = await response.json();
      if (!Array.isArray(result) || result.length !== 2 || result.some((item) => !item || item.error)) return 'unavailable';
      const count = Number(result[0].result);
      if (!Number.isSafeInteger(count) || count < 1) return 'unavailable';
      if (![0, 1].includes(Number(result[1].result))) return 'unavailable';
      return count <= maximum;
    } catch {
      return 'unavailable';
    }
  }

  // Free serverless fallback: per-instance only. Configure Upstash/KV for shared cross-instance limits.
  const now = Date.now();
  const key = scope + ':' + keyHash;
  let entry = buckets.get(key);
  if (!entry || entry.expiresAt <= now) entry = { count: 0, expiresAt: now + windowSeconds * 1000 };
  entry.count += 1;
  buckets.set(key, entry);
  if (buckets.size > 4000) {
    for (const [bucketKey, bucket] of buckets) if (bucket.expiresAt <= now) buckets.delete(bucketKey);
  }
  return entry.count <= maximum;
}

module.exports = { rateLimit };
