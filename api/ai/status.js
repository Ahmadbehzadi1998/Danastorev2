'use strict';

const { send } = require('../../lib/admin-auth');

module.exports = function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return send(res, 405, { ok: false, error: 'method_not_allowed' });
  }
  const configured = Boolean(process.env.NVIDIA_NIM_API_KEY && process.env.NVIDIA_NIM_MODEL);
  return send(res, 200, {
    ok: true,
    customerAssistant: configured ? 'nvidia_nim' : 'catalog_fallback',
    adminAssistant: configured ? 'nvidia_nim' : 'not_configured'
  });
};
