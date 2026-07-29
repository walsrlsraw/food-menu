const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

// ====== 管理员 OpenID 白名单 ======
const ADMIN_OPENIDS = [
  'osZ883cz3PuWEGyS5Acqf0uaMCL4',  // 替换为管理员1的 OpenID
  'OPENID_2'   // 替换为管理员2的 OpenID
];

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext();
  const openid = wxContext.OPENID;

  // 权限校验
  if (!ADMIN_OPENIDS.includes(openid)) {
    return { success: false, message: '无权限操作' };
  }

  try {
    const { name, coverImg, category, ingredients, remark, isPublic } = event;
    const now = db.serverDate();

    const result = await db.collection('recipes').add({
      data: {
        name,
        coverImg: coverImg || '',
        category: category || [],
        ingredients: ingredients || [],
        remark: remark || '',
        isPublic: isPublic !== undefined ? isPublic : true,
        createTime: now,
        updateTime: now
      }
    });

    return { success: true, data: { _id: result._id } };
  } catch (err) {
    console.error('添加菜谱失败:', err);
    return { success: false, message: err.message };
  }
};
