/**
 * 全局常量配置
 */

// 开发模式：true 时跳过云函数验证，始终视为管理员（方便本地调试）
// 正式上线前请改为 false，并正确配置云函数中的管理员 OpenID
const DEV_MODE = false;

// 菜谱分类（6项，场景式分类）
const CATEGORIES = [
  '家常热炒',
  '硬菜大餐',
  '汤羹粥品',
  '凉拌冷盘',
  '主食面点',
  '烘焙甜品'
];

// 排序选项
const SORT_OPTIONS = {
  NEWEST: { field: 'createTime', order: 'desc', label: '最新发布' },
  OLDEST: { field: 'createTime', order: 'asc', label: '最早发布' }
};

// 云存储图片上传路径
const CLOUD_IMG_PATH = 'recipe-images';

module.exports = {
  DEV_MODE,
  CATEGORIES,
  SORT_OPTIONS,
  CLOUD_IMG_PATH
};
