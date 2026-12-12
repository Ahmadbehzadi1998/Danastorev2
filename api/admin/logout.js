const { send, originAllowed, cookieOptions, revokeSession } = require("../../lib/admin-auth");
module.exports = async function handler(req,res) {
  res.setHeader("Cache-Control","no-store, max-age=0");
  if (req.method !== "POST") { res.setHeader("Allow","POST"); return send(res,405,{ok:false,error:"method_not_allowed"}); }
  if (!originAllowed(req)) return send(res,403,{ok:false,error:"origin_rejected"});
  const result=await revokeSession(req);
  res.setHeader("Set-Cookie",cookieOptions("",0));
  if (!result.ok) return send(res,503,{ok:false,error:"session_revocation_unavailable",authenticated:false});
  return send(res,200,{ok:true,authenticated:false,revoked:result.revoked});
};
