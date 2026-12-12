'use strict';

const { send, originAllowed, verifySession } = require('../../lib/admin-auth');
const { rateLimit } = require('../../lib/ai-rate-limit');
const { validateAdminPayload, buildAdminMessages, requestNimCompletion } = require('../../lib/ai-service');

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return send(res, 405, { ok: false, error: 'method_not_allowed' });
  }
  if (!originAllowed(req)) return send(res, 403, { ok: false, error: 'origin_rejected' });

  let session;
  try { session = await verifySession(req); } catch { session = null; }
  if (!session || session.role !== 'admin') return send(res, 401, { ok: false, error: 'admin_auth_required' });

  const validated = validateAdminPayload(req.body);
  if (!validated.ok) return send(res, 400, { ok: false, error: validated.error });

  const limit = await rateLimit(req, 'admin', 30, 300);
  if (limit === 'unavailable') return send(res, 503, { ok: false, error: 'rate_limit_unavailable' });
  if (!limit) {
    res.setHeader('Retry-After', '300');
    return send(res, 429, { ok: false, error: 'too_many_requests' });
  }

  try {
    const answer = await requestNimCompletion(buildAdminMessages(validated.value), { maxTokens: 900 });
    return send(res, 200, { ok: true, answer });
  } catch (error) {
    if (error && error.code === 'AI_NOT_CONFIGURED') return send(res, 503, { ok: false, error: 'ai_not_configured' });
    if (error && error.code === 'AI_TIMEOUT') return send(res, 504, { ok: false, error: 'ai_timeout' });
    if (error && error.code === 'AI_UPSTREAM_BUSY') return send(res, 503, { ok: false, error: 'ai_temporarily_busy' });
    console.error('[dana-ai] admin inference failed', error && error.code ? error.code : 'unknown');
    return send(res, 502, { ok: false, error: 'ai_unavailable' });
  }
};
