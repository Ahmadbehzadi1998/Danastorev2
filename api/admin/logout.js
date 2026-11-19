const { send, originAllowed, cookieOptions } = require("../../lib/admin-auth");
module.exports = function handler(req,res) {
  if (req.method !== "POST") { res.setHeader("Allow","POST"); return send(res,405,{ok:false,error:"method_not_allowed"}); }
  if (!originAllowed(req)) return send(res,403,{ok:false,error:"origin_rejected"});
  res.setHeader("Set-Cookie",cookieOptions("",0));
  return send(res,200,{ok:true,authenticated:false});
};
