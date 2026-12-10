'use strict';

const { send, originAllowed } = require('../../lib/admin-auth');
const { rateLimit } = require('../../lib/ai-rate-limit');
const { validateCustomerPayload, buildCustomerMessages, buildCustomerFallbackAnswer, requestNimCompletion } = require('../../lib/ai-service');

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return send(res, 405, { ok: false, error: 'method_not_allowed' });
  }
  if (!originAllowed(req)) return send(res, 403, { ok: false, error: 'origin_rejected' });

  const validated = validateCustomerPayload(req.body);
  if (!validated.ok) return send(res, 400, { ok: false, error: validated.error });

  const limit = await rateLimit(req, 'customer', 20, 300);
  if (limit === 'unavailable') return send(res, 503, { ok: false, error: 'rate_limit_unavailable' });
  if (!limit) {
    res.setHeader('Retry-After', '300');
    return send(res, 429, { ok: false, error: 'too_many_requests' });
  }

  try {
    const answer = await requestNimCompletion(buildCustomerMessages(validated.value), { maxTokens: 420 });
    return send(res, 200, { ok: true, answer });
  } catch (error) {
    if (error && error.code === 'AI_NOT_CONFIGURED') return send(res, 200, { ok: true, answer: buildCustomerFallbackAnswer(validated.value), mode: 'catalog_fallback' });
    if (error && error.code === 'AI_TIMEOUT') return send(res, 504, { ok: false, error: 'ai_timeout' });
    if (error && error.code === 'AI_UPSTREAM_BUSY') return send(res, 503, { ok: false, error: 'ai_temporarily_busy' });
    console.error('[dana-ai] customer inference failed', error && error.code ? error.code : 'unknown');
    return send(res, 502, { ok: false, error: 'ai_unavailable' });
  }
};
