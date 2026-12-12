const { send, verifySession } = require("../../lib/admin-auth");
module.exports = async function handler(req,res) {
  res.setHeader("Cache-Control","no-store, max-age=0");
  if (req.method !== "GET") { res.setHeader("Allow","GET"); return send(res,405,{ok:false,error:"method_not_allowed"}); }
  try {
    const session=await verifySession(req);
    return send(res,200,{ok:true,authenticated:!!session,role:session?"admin":null});
  } catch { return send(res,503,{ok:false,error:"session_store_unavailable"}); }
};
