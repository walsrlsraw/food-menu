const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

// ====== 管理员 OpenID 白名单 ======
// 请替换为实际的 OpenID（在微信云开发控制台 -> 用户管理中可查看）
const ADMIN_OPENIDS = [
  'osZ883cz3PuWEGyS5Acqf0uaMCL4',  // 替换为管理员1的 OpenID
  'OPENID_2'   // 替换为管理员2的 OpenID
];

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext();
  const openid = wxContext.OPENID;
  const isAdmin = ADMIN_OPENIDS.includes(openid);

  return { openid, isAdmin };
};
