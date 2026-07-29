# 权限认证流程

## 概述

采用云函数内硬编码 OpenID 白名单模式，不使用数据库存储管理员信息。

## 管理员判断流程

```
app.onLaunch
    │
    ▼
DEV_MODE === true ?
    │                   
    ├── YES → 直接设为管理员（跳过后续所有步骤）
    │
    └── NO  → wx.cloud.callFunction('getUserInfo')
                  │
                  ▼
             云函数返回 { openid, isAdmin }
                  │
                  ▼
             app.globalData 存储 isAdmin + openid
                  │
                  ▼
             页面通过 await app.waitForAdmin() 获取状态
```

## 竞态条件处理

`app.onLaunch` 异步调用云函数，但页面 `onShow` 是同步的。为防止页面在 `checkAdminStatus` 完成前读取 `isAdmin`（此时为 `false`），采用 Promise 等待机制：

```js
// app.js
waitForAdmin() {
  // 返回 Promise，在 adminReady 变为 true 时 resolve
  // 最多轮询等待 5 秒
}

// 页面 onShow
async onShow() {
  const isAdmin = await app.waitForAdmin();
  this.setData({ isAdmin });
}
```

## 4 个云函数中的权限校验

每个云函数（addRecipe / updateRecipe / deleteRecipe）入口模板：

```js
const ADMIN_OPENIDS = [
  'oxxxxxxxxxxxxxx1',  // 管理员 1
  'oxxxxxxxxxxxxxx2'   // 管理员 2
];

exports.main = async (event, context) => {
  const { OPENID } = cloud.getWXContext();
  if (!ADMIN_OPENIDS.includes(OPENID)) {
    return { success: false, message: '无权限' };
  }
  // ... 执行业务逻辑
};
```

## DEV_MODE 模式

`utils/config.js` 中 `DEV_MODE = true` 时：
- 前端直接操作数据库（`db.collection().add/update/remove`）
- 不调用任何云函数
- 所有用户均视为管理员

**仅在本地开发调试时使用，正式上线前必须设为 `false`。**
