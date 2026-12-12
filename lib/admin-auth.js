const crypto = require("node:crypto");
const { promisify } = require("node:util");
const scrypt = promisify(crypto.scrypt);
const COOKIE = "__Host-dana_admin";
const MAX_AGE = 8 * 60 * 60;
const attempts = new Map();

function send(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store, max-age=0");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.end(JSON.stringify(body));
}
function secret() {
  const value = process.env.SESSION_SECRET || "";
  if (Buffer.byteLength(value) < 32) throw new Error("SESSION_SECRET must contain at least 32 bytes");
  return value;
}
function originAllowed(req) {
  const origin = req.headers.origin;
  const host = String(req.headers["x-forwarded-host"] || req.headers.host || "").split(",")[0].trim().toLowerCase();
  if (!origin || !host) return false;
  try {
    const parsed = new URL(origin);
    return parsed.protocol === "https:" && parsed.host.toLowerCase() === host;
  } catch { return false; }
}
function sign(value) {
  return crypto.createHmac("sha256", secret()).update(value).digest("base64url");
}
function cookieOptions(value, maxAge) {
  return `${COOKIE}=${value}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`;
}
function readCookie(req) {
  const raw = req.headers.cookie || "";
  const item = raw.split(";").map(x => x.trim()).find(x => x.startsWith(COOKIE + "="));
  return item ? item.slice(COOKIE.length + 1) : "";
}
function readVerifiedSession(req) {
  const token = readCookie(req);
  const [payload, signature, extra] = token.split(".");
  if (!payload || !signature || extra) return null;
  const expected = Buffer.from(sign(payload));
  const supplied = Buffer.from(signature);
  if (expected.length !== supplied.length || !crypto.timingSafeEqual(expected, supplied)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    const now = Math.floor(Date.now()/1000);
    if (data.role !== "admin" || !Number.isInteger(data.iat) || !Number.isInteger(data.exp) ||
        data.iat > now + 60 || data.exp <= now || data.exp <= data.iat ||
        data.exp - data.iat > MAX_AGE || typeof data.nonce !== "string" || data.nonce.length < 16) return null;
    return data;
  } catch { return null; }
}
function redisConfig() {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || "";
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || "";
  if (Boolean(url) !== Boolean(token)) return null;
  if (!url && process.env.NODE_ENV === "production") return null;
  if (!url) return { local: true };
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:") return null;
    return { url: url.replace(/\\/+$/, ""), token };
  } catch { return null; }
}
const revokedSessions = new Map();
async function redisSessionCommand(config, command) {
  const response = await fetch(config.url + "/pipeline", {
    method: "POST",
    headers: { "Authorization": "Bearer " + config.token, "Content-Type": "application/json" },
    body: JSON.stringify([command]),
    cache: "no-store",
    signal: AbortSignal.timeout(4000)
  });
  if (!response.ok) throw new Error("session_store_unavailable");
  const result = await response.json();
  if (!Array.isArray(result) || result.length !== 1 || !result[0] || result[0].error) throw new Error("session_store_unavailable");
  return result[0].result;
}
async function verifySession(req) {
  const data = readVerifiedSession(req);
  if (!data) return null;
  const config = redisConfig();
  if (!config) return null;
  const key = "dana:admin:revoked:" + data.nonce;
  if (config.local) {
    const expiry = revokedSessions.get(data.nonce);
    if (expiry && expiry > Date.now()) return null;
    if (expiry) revokedSessions.delete(data.nonce);
    return data;
  }
  try {
    const result = await redisSessionCommand(config, ["GET", key]);
    return result === null || result === undefined ? data : null;
  } catch { return null; }
}
async function revokeSession(req) {
  const data = readVerifiedSession(req);
  if (!data) return { ok: true, revoked: false };
  const ttl = Math.max(1, data.exp - Math.floor(Date.now()/1000));
  const config = redisConfig();
  if (!config) return { ok: false, revoked: false };
  if (config.local) {
    revokedSessions.set(data.nonce, Date.now() + ttl * 1000);
    if (revokedSessions.size > 5000) {
      const now = Date.now();
      for (const [nonce, expiry] of revokedSessions) if (expiry <= now) revokedSessions.delete(nonce);
    }
    return { ok: true, revoked: true };
  }
  try {
    const result = await redisSessionCommand(config, ["SET", "dana:admin:revoked:" + data.nonce, "1", "EX", ttl]);
    return { ok: result === "OK", revoked: result === "OK" };
  } catch { return { ok: false, revoked: false }; }
}
function createSession() {
  const now = Math.floor(Date.now()/1000);
  const payload = Buffer.from(JSON.stringify({ role:"admin", iat:now, exp:now+MAX_AGE, nonce:crypto.randomBytes(16).toString("hex") })).toString("base64url");
  return payload + "." + sign(payload);
}
async function verifyPassword(password) {
  const stored = process.env.ADMIN_PASSWORD_HASH || "";
  const parts = stored.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const [, salt, hash] = parts;
  if (!/^[a-f0-9]{32,128}$/i.test(salt) || !/^[a-f0-9]{128}$/i.test(hash)) return false;
  const derived = await scrypt(password, Buffer.from(salt,"hex"), 64, { N: 16384, r: 8, p: 1, maxmem: 64*1024*1024 });
  const expected = Buffer.from(hash,"hex");
  return crypto.timingSafeEqual(derived, expected);
}
async function rateLimit(req) {
  const forwarded = String(req.headers["x-forwarded-for"] || "").split(",").map(value => value.trim()).filter(Boolean);
  const ip = String(req.headers["x-real-ip"] || forwarded[forwarded.length - 1] || (req.socket && req.socket.remoteAddress) || "unknown").trim();
  const keyHash = crypto.createHash("sha256").update(ip).digest("hex").slice(0, 32);
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || "";
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || "";
  if (Boolean(redisUrl) !== Boolean(redisToken)) return "unavailable";
  if (!redisUrl && !redisToken && process.env.NODE_ENV === "production") return "unavailable";
  if (redisUrl && redisToken) {
    try {
      const parsed = new URL(redisUrl);
      if (parsed.protocol !== "https:") return "unavailable";
      const key = `dana:admin:login:${keyHash}`;
      const redisBase = redisUrl.replace(/\/+$/, "");
      const response = await fetch(redisBase + "/pipeline", {
        method: "POST",
        headers: {"Authorization": `Bearer ${redisToken}`, "Content-Type": "application/json"},
        body: JSON.stringify([["INCR", key], ["EXPIRE", key, 900, "NX"]]),
        cache: "no-store",
        signal: AbortSignal.timeout(4000)
      });
      if (!response.ok) return "unavailable";
      const result = await response.json();
      if (!Array.isArray(result) || result.length !== 2 || result.some((item) => !item || item.error)) return "unavailable";
      const count = Number(result[0].result);
      if (!Number.isSafeInteger(count) || count < 1 || ![0, 1].includes(Number(result[1].result))) return "unavailable";
      return count <= 8;
    } catch { return "unavailable"; }
  }
  // Compatibility fallback. Configure both Upstash variables for cross-instance protection.
  const now = Date.now();
  const entry = attempts.get(keyHash) || {count:0,until:now+15*60*1000};
  if (entry.until <= now) {entry.count=0;entry.until=now+15*60*1000;}
  entry.count++;
  attempts.set(keyHash,entry);
  if (attempts.size > 5000) for (const [key,value] of attempts) if (value.until < now) attempts.delete(key);
  return entry.count <= 8;
}
module.exports = { send, originAllowed, cookieOptions, verifySession, revokeSession, createSession, verifyPassword, rateLimit, MAX_AGE };
