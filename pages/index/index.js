const { CATEGORIES, SORT_OPTIONS } = require('../../utils/config');
const db = wx.cloud.database();
const _ = db.command;

Page({
  data: {
    categories: ['全部', ...CATEGORIES],
    activeCategory: '全部',
    sortOption: SORT_OPTIONS.NEWEST,
    sortLabel: '最新',
    recipes: [],
    loading: true,
    isAdmin: false
  },

  async onShow() {
    // 等待管理员状态就绪后再渲染（避免竞态条件）
    const app = getApp();
    const isAdmin = await app.waitForAdmin();
    this.setData({ isAdmin });
    this.loadRecipes();
  },

  // 加载菜谱列表
  async loadRecipes() {
    this.setData({ loading: true });

    try {
      // 构建查询条件
      const whereCondition = { isPublic: true };
      if (this.data.activeCategory !== '全部') {
        whereCondition.category = _.in([this.data.activeCategory]);
      }

      const res = await db.collection('recipes')
        .where(whereCondition)
        .orderBy(this.data.sortOption.field, this.data.sortOption.order)
        .get();

      // 格式化时间显示
      const recipes = res.data.map((item) => {
        const updateTime = item.updateTime ? this.formatTime(item.updateTime) : '';
        const createTime = item.createTime ? this.formatTime(item.createTime) : '';
        return {
          ...item,
          displayTime: updateTime || createTime || ''
        };
      });

      this.setData({
        recipes: recipes,
        loading: false
      });
    } catch (err) {
      console.error('加载菜谱失败:', err);
      this.setData({ loading: false });
      wx.showToast({
        title: '加载失败，请下拉刷新',
        icon: 'none'
      });
    }
  },

  // 切换分类
  onCategoryTap(e) {
    const category = e.currentTarget.dataset.category;
    if (category === this.data.activeCategory) return;

    this.setData({ activeCategory: category }, () => {
      this.loadRecipes();
    });
  },

  // 切换排序
  onToggleSort() {
    const newSort = this.data.sortOption === SORT_OPTIONS.NEWEST
      ? SORT_OPTIONS.OLDEST
      : SORT_OPTIONS.NEWEST;

    this.setData({
      sortOption: newSort,
      sortLabel: newSort === SORT_OPTIONS.NEWEST ? '最新' : '最早',
    }, () => {
      this.loadRecipes();
    });
  },

  // 跳转详情页
  goToDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/detail/detail?id=${id}`
    });
  },

  // 跳转添加页
  goToAdd() {
    wx.navigateTo({
      url: '/pages/add-edit/add-edit'
    });
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.loadRecipes().then(() => {
      wx.stopPullDownRefresh();
    });
  },

  // 格式化时间
  formatTime(date) {
    const d = new Date(date);
    const now = new Date();
    const diff = now - d;
    const pad = (n) => n.toString().padStart(2, '0');

    // 当天显示"今天 HH:MM"
    if (diff < 86400000 && d.getDate() === now.getDate()) {
      return '今天 ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
    }
    // 昨天
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    if (d.getDate() === yesterday.getDate() &&
        d.getMonth() === yesterday.getMonth() &&
        d.getFullYear() === yesterday.getFullYear()) {
      return '昨天 ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
    }
    // 今年内显示 "MM-DD"
    if (d.getFullYear() === now.getFullYear()) {
      return pad(d.getMonth() + 1) + '-' + pad(d.getDate());
    }
    // 跨年显示 "YYYY-MM-DD"
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
});
