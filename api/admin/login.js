const { send, originAllowed, cookieOptions, createSession, verifyPassword, rateLimit, MAX_AGE } = require("../../lib/admin-auth");
module.exports = async function handler(req,res) {
  res.setHeader("Cache-Control","no-store, max-age=0");
  if (req.method !== "POST") { res.setHeader("Allow","POST"); return send(res,405,{ok:false,error:"method_not_allowed"}); }
  if (!originAllowed(req)) return send(res,403,{ok:false,error:"origin_rejected"});
  const limit = await rateLimit(req);
  if (limit === "unavailable") return send(res,503,{ok:false,error:"rate_limit_unavailable"});
  if (!limit) { res.setHeader("Retry-After","900"); return send(res,429,{ok:false,error:"too_many_attempts"}); }
  if (!process.env.ADMIN_PASSWORD_HASH || !process.env.SESSION_SECRET) return send(res,503,{ok:false,error:"admin_auth_not_configured"});
  let body=req.body;
  if (typeof body === "string") { try { body=JSON.parse(body); } catch { body={}; } }
  const password=typeof body?.password==="string"?body.password:"";
  if (!password || password.length>256) return send(res,400,{ok:false,error:"invalid_credentials"});
  try {
    if (!await verifyPassword(password)) return send(res,401,{ok:false,error:"invalid_credentials"});
    res.setHeader("Set-Cookie",cookieOptions(createSession(),MAX_AGE));
    return send(res,200,{ok:true,authenticated:true,expiresIn:MAX_AGE});
  } catch {
    return send(res,503,{ok:false,error:"auth_configuration_error"});
  }
};
