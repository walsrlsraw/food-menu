const db = wx.cloud.database();
const { DEV_MODE } = require('../../utils/config');

Page({
  data: {
    recipe: null,
    loading: true,
    isAdmin: false
  },

  onLoad(options) {
    const { id } = options;
    if (id) {
      this.recipeId = id;
      this.loadRecipe(id);
    }
  },

  async onShow() {
    // 等待管理员状态就绪后再渲染
    const app = getApp();
    const isAdmin = await app.waitForAdmin();
    this.setData({ isAdmin });
    // 从编辑页返回时刷新数据
    if (this.recipeId && this.data.recipe) {
      this.loadRecipe(this.recipeId);
    }
  },

  // 加载菜谱详情
  async loadRecipe(id) {
    this.setData({ loading: true });

    try {
      const res = await db.collection('recipes').doc(id).get();
      this.setData({
        recipe: res.data,
        loading: false
      });
    } catch (err) {
      console.error('加载菜谱失败:', err);
      this.setData({ loading: false });
      wx.showToast({
        title: '加载失败，请重试',
        icon: 'none'
      });
    }
  },

  // 跳转编辑页
  onEdit() {
    const { recipe } = this.data;
    if (!recipe) return;
    wx.navigateTo({
      url: `/pages/add-edit/add-edit?id=${recipe._id}`
    });
  },

  // 删除菜谱
  onDelete() {
    wx.showModal({
      title: '确认删除',
      content: '确定要删除「' + this.data.recipe.name + '」吗？删了可就找不回来啦～',
      confirmText: '删除',
      confirmColor: '#E57373',
      success: async (res) => {
        if (res.confirm) {
          await this.doDelete();
        }
      }
    });
  },

  // 执行删除
  async doDelete() {
    wx.showLoading({ title: '正在删除…' });

    try {
      if (DEV_MODE) {
        // 开发模式：直接操作数据库
        await db.collection('recipes').doc(this.data.recipe._id).remove();
      } else {
        const res = await wx.cloud.callFunction({
          name: 'deleteRecipe',
          data: {
            docId: this.data.recipe._id
          }
        });
        if (!res.result.success) {
          throw new Error(res.result.message || '删除失败');
        }
      }

      wx.hideLoading();
      wx.showToast({ title: '删掉啦 🗑', icon: 'success' });
      setTimeout(() => { wx.navigateBack(); }, 1500);
    } catch (err) {
      wx.hideLoading();
      console.error('删除失败:', err);
      wx.showToast({
        title: '出了点问题，再试一次吧',
        icon: 'none'
      });
    }
  },

  // 分享
  onShareAppMessage() {
    const { recipe } = this.data;
    return {
      title: recipe ? `来看看这道「${recipe.name}」` : '啸啸的专属饭桌',
      path: `/pages/detail/detail?id=${recipe ? recipe._id : ''}`,
      imageUrl: recipe ? recipe.coverImg : ''
    };
  }
});
