const { DEV_MODE, CATEGORIES, CLOUD_IMG_PATH } = require('../../utils/config');
const db = wx.cloud.database();

Page({
  data: {
    isEdit: false,
    editId: '',
    submitting: false,

    // 表单字段
    name: '',
    coverImg: '',
    coverTempPath: '',
    selectedCategories: [],
    ingredients: [{ name: '', amount: '' }],
    remark: '',

    // 常量
    categories: CATEGORIES
  },

  onLoad(options) {
    const { id } = options;
    if (id) {
      // 编辑模式
      this.setData({ isEdit: true, editId: id });
      wx.setNavigationBarTitle({ title: '✨ 编辑菜谱' });
      this.loadRecipe(id);
    } else {
      // 添加模式
      wx.setNavigationBarTitle({ title: '✨ 收录新菜' });
    }
  },

  // 加载菜谱数据（编辑模式）
  async loadRecipe(id) {
    wx.showLoading({ title: '加载中...' });
    try {
      const res = await db.collection('recipes').doc(id).get();
      const recipe = res.data;

      // 初始化食材列表（至少保留一项空行）
      const ingredients = (recipe.ingredients && recipe.ingredients.length > 0)
        ? recipe.ingredients
        : [{ name: '', amount: '' }];

      this.setData({
        name: recipe.name || '',
        coverImg: recipe.coverImg || '',
        selectedCategories: recipe.category || [],
        ingredients: ingredients,
        remark: recipe.remark || ''
      });
    } catch (err) {
      console.error('加载菜谱失败:', err);
      wx.showToast({
        title: '加载失败，请重试',
        icon: 'none'
      });
    } finally {
      wx.hideLoading();
    }
  },

  // ===== 封面图 =====
  onChooseCover() {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        this.setData({
          coverTempPath: res.tempFiles[0].tempFilePath
        });
      }
    });
  },

  onRemoveCover() {
    this.setData({
      coverImg: '',
      coverTempPath: ''
    });
  },

  // ===== 文本字段 =====
  onNameInput(e) {
    this.setData({ name: e.detail.value });
  },

  onRemarkInput(e) {
    this.setData({ remark: e.detail.value });
  },

  // ===== 分类 =====
  onCategoryToggle(e) {
    const category = e.currentTarget.dataset.category;
    let selected = [...this.data.selectedCategories];
    const index = selected.indexOf(category);
    if (index > -1) {
      selected.splice(index, 1);
    } else {
      selected.push(category);
    }
    this.setData({ selectedCategories: selected });
  },

  // ===== 食材 =====
  onIngredientNameInput(e) {
    const index = e.currentTarget.dataset.index;
    const value = e.detail.value;
    const ingredients = this.data.ingredients;
    ingredients[index].name = value;
    this.setData({ ingredients });
  },

  onIngredientAmountInput(e) {
    const index = e.currentTarget.dataset.index;
    const value = e.detail.value;
    const ingredients = this.data.ingredients;
    ingredients[index].amount = value;
    this.setData({ ingredients });
  },

  onAddIngredient() {
    const ingredients = [...this.data.ingredients, { name: '', amount: '' }];
    this.setData({ ingredients });
  },

  onRemoveIngredient(e) {
    const index = e.currentTarget.dataset.index;
    if (this.data.ingredients.length <= 1) return;
    const ingredients = this.data.ingredients.filter((_, i) => i !== index);
    this.setData({ ingredients });
  },

  // ===== 表单校验 =====
  validateForm() {
    if (!this.data.name.trim()) {
      wx.showToast({ title: '请给菜起个名字吧', icon: 'none' });
      return false;
    }
    if (this.data.selectedCategories.length === 0) {
      wx.showToast({ title: '至少选一个分类哦', icon: 'none' });
      return false;
    }
    return true;
  },

  // ===== 提交 =====
  async onSubmit() {
    if (!this.validateForm() || this.data.submitting) return;

    this.setData({ submitting: true });
    wx.showLoading({ title: '正在保存…' });

    try {
      // 过滤空的食材项
      const ingredients = this.data.ingredients.filter(
        (item) => item.name.trim() !== ''
      );

      // 上传封面图（如果有新的临时路径）
      let coverImg = this.data.coverImg;
      if (this.data.coverTempPath) {
        coverImg = await this.uploadCover();
      }

      const recipeData = {
        name: this.data.name.trim(),
        coverImg: coverImg,
        category: this.data.selectedCategories,
        ingredients: ingredients,
        remark: this.data.remark.trim(),
        isPublic: true
      };

      let result;
      if (DEV_MODE) {
        // 开发模式：直接操作数据库
        result = await this.submitDirect(recipeData);
      } else if (this.data.isEdit) {
        result = await wx.cloud.callFunction({
          name: 'updateRecipe',
          data: {
            docId: this.data.editId,
            ...recipeData
          }
        });
      } else {
        result = await wx.cloud.callFunction({
          name: 'addRecipe',
          data: recipeData
        });
      }

      wx.hideLoading();

      const success = DEV_MODE ? result : result.result.success;
      const message = DEV_MODE ? '' : result.result.message;

      if (success) {
        wx.showToast({
          title: this.data.isEdit ? '修改好啦 ✨' : '收录成功 🎉',
          icon: 'success'
        });
        setTimeout(() => {
          wx.navigateBack();
        }, 1500);
      } else {
        wx.showToast({
          title: message || '操作失败',
          icon: 'none'
        });
        this.setData({ submitting: false });
      }
    } catch (err) {
      wx.hideLoading();
      console.error('提交失败:', err);
      wx.showToast({
        title: '出了点问题，再试一次吧',
        icon: 'none'
      });
      this.setData({ submitting: false });
    }
  },

  // 开发模式：直接操作数据库（无需部署云函数）
  async submitDirect(recipeData) {
    try {
      if (this.data.isEdit) {
        await db.collection('recipes').doc(this.data.editId).update({
          data: {
            ...recipeData,
            updateTime: db.serverDate()
          }
        });
      } else {
        await db.collection('recipes').add({
          data: {
            ...recipeData,
            createTime: db.serverDate(),
            updateTime: db.serverDate()
          }
        });
      }
      return true;
    } catch (err) {
      console.error('保存失败:', err);
      throw err;
    }
  },

  // 上传封面图到云存储
  async uploadCover() {
    const cloudPath = `${CLOUD_IMG_PATH}/${Date.now()}-${Math.random().toString(36).slice(2)}.jpg`;
    const res = await wx.cloud.uploadFile({
      cloudPath: cloudPath,
      filePath: this.data.coverTempPath
    });
    return res.fileID;
  }
});
