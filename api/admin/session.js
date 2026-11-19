const { send, verifySession } = require("../../lib/admin-auth");
module.exports = function handler(req,res) {
  if (req.method !== "GET") { res.setHeader("Allow","GET"); return send(res,405,{ok:false,error:"method_not_allowed"}); }
  try {
    const session=verifySession(req);
    return send(res,200,{ok:true,authenticated:!!session,role:session?"admin":null});
  } catch { return send(res,200,{ok:true,authenticated:false}); }
};
