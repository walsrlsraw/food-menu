App({
  globalData: {
    isAdmin: false,
    openid: '',
    adminReady: false
  },

  // 等待管理员状态就绪（页面需 await 此方法后再读取 isAdmin）
  waitForAdmin() {
    if (this._adminReadyPromise) return this._adminReadyPromise;

    this._adminReadyPromise = new Promise((resolve) => {
      // 如果已经完成，直接返回
      if (this.globalData.adminReady) {
        resolve(this.globalData.isAdmin);
        return;
      }
      // 否则轮询等待（最多等 5 秒）
      let attempts = 0;
      const maxAttempts = 50;
      const timer = setInterval(() => {
        attempts++;
        if (this.globalData.adminReady || attempts >= maxAttempts) {
          clearInterval(timer);
          resolve(this.globalData.isAdmin);
        }
      }, 100);
    });

    return this._adminReadyPromise;
  },

  onLaunch() {
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上的基础库以使用云能力');
    } else {
      wx.cloud.init({
        env: 'cloud1-d0g6zj67h83dd8392',
        traceUser: true
      });
    }

    // 获取用户 OpenID 并判断是否为管理员
    this.checkAdminStatus();
  },

  async checkAdminStatus() {
    // 开发模式：跳过云函数，直接设为管理员
    const { DEV_MODE } = require('./utils/config');
    if (DEV_MODE) {
      console.log('[Admin] 开发模式：已跳过云函数验证，当前为管理员身份');
      this.globalData.isAdmin = true;
      this.globalData.openid = 'DEV_MODE';
      this.globalData.adminReady = true;
      return;
    }

    try {
      const res = await wx.cloud.callFunction({
        name: 'getUserInfo'
      });
      const { openid, isAdmin } = res.result;
      this.globalData.openid = openid;
      this.globalData.isAdmin = isAdmin;
      console.log('========== 你的 OpenID 如下（复制它填入云函数白名单）==========');
      console.log('OpenID:', openid);
      console.log('管理员状态:', isAdmin ? '是' : '否（需将此 OpenID 填入云函数白名单）');
      console.log('===============================================================');
    } catch (err) {
      const msg = 'getUserInfo 云函数调用失败：' + err.message;
      console.error('[Admin]', msg);
      // 弹窗提醒，确保能看到
      wx.showModal({
        title: '云函数未就绪',
        content: '请确保已部署 getUserInfo 云函数。\n\n错误：' + err.message,
        showCancel: false
      });
    } finally {
      this.globalData.adminReady = true;
    }
  }
});
