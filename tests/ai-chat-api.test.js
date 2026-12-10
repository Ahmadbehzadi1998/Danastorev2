'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const handler = require('../api/ai/chat');

test('customer chat endpoint returns a safe catalogue fallback without NVIDIA credentials', async () => {
  const previous = {
    upUrl: process.env.UPSTASH_REDIS_REST_URL,
    upToken: process.env.UPSTASH_REDIS_REST_TOKEN,
    nimKey: process.env.NVIDIA_NIM_API_KEY,
    nimModel: process.env.NVIDIA_NIM_MODEL,
    fetch: global.fetch
  };
  process.env.UPSTASH_REDIS_REST_URL = 'https://example.upstash.io';
  process.env.UPSTASH_REDIS_REST_TOKEN = 'test-token';
  delete process.env.NVIDIA_NIM_API_KEY;
  delete process.env.NVIDIA_NIM_MODEL;
  global.fetch = async (url, options) => {
    assert.match(String(url), /example\.upstash\.io\/pipeline$/);
    const commands = JSON.parse(options.body);
    assert.equal(commands[0][0], 'INCR');
    assert.equal(commands[1][0], 'EXPIRE');
    assert.equal(commands[1][3], 'NX');
    return { ok: true, json: async () => [{ result: 1 }, { result: 1 }] };
  };

  const headers = {};
  let payload;
  const res = {
    statusCode: 0,
    setHeader(name, value) { headers[name.toLowerCase()] = value; },
    end(value) { payload = JSON.parse(value); }
  };

  try {
    await handler({
      method: 'POST',
      headers: {
        origin: 'https://dana-store.vercel.app',
        host: 'dana-store.vercel.app',
        'x-real-ip': '203.0.113.88'
      },
      body: { message: 'قیمت کاپوچینو چنده؟' }
    }, res);
    assert.equal(res.statusCode, 200);
    assert.equal(payload.ok, true);
    assert.equal(payload.mode, 'catalog_fallback');
    assert.match(payload.answer, /قیمت روز و موجودی/);
    assert.match(payload.answer, /wa\.me\/989106008116/);
    assert.equal(headers['cache-control'], 'no-store, max-age=0');
    assert.match(headers['x-robots-tag'], /noindex/);
  } finally {
    for (const [key, value] of Object.entries({
      UPSTASH_REDIS_REST_URL: previous.upUrl,
      UPSTASH_REDIS_REST_TOKEN: previous.upToken,
      NVIDIA_NIM_API_KEY: previous.nimKey,
      NVIDIA_NIM_MODEL: previous.nimModel
    })) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
    global.fetch = previous.fetch;
  }
});
