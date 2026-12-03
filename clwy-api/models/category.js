'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Category extends Model {
    // 这个方法不用你手动调，models/index.js 会遍历所有模型自动调用它
    // 参数 models 是所有模型的集合：Category / Course / Chapter / User / Like / Setting
    static associate(models) {
      // 一个分类下有多门课程，所以用 hasMany，别名用复数
      Category.hasMany(models.Course, { as: 'courses', foreignKey: 'categoryId' })
    }
  }
  Category.init({
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: { msg: '分类名称不能为空。' },
        len: { args: [2, 20], msg: '分类名称长度为 2 到 20 个字符。' },
        // 自定义校验器：Sequelize 在 create / update 写库之前自动调用
        // value 是 name 这个字段当前要写入的值，不是整个对象
        async isUnique(value) {
          const category = await Category.findOne({ where: { name: value } })
          // this 是"正在保存的那条记录"：
          //   新增时 this.id 是 undefined
          //   更新时 this.id 是自己的 id
          // 查到的记录如果就是自己（id 相同），说明名字没被别人占用，放行。
          // 不写这个判断的话，更新时只改 rank 不改 name 会误报"名称已存在"。
          if (category && category.id !== this.id) {
            throw new Error('分类名称已存在。')
          }
        }
      }
    },
    rank: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        isInt: { msg: '排序值必须是整数。' },
        // Sequelize 没有"必须大于 0"的内置校验器，只能自己写
        // 规则统一：抛错就拦截，不抛就通过
        positive(value) {
          if (value <= 0) throw new Error('排序值从 1 开始，不能为 0 或负数。')
        }
      }
    }
  }, {
    sequelize,
    modelName: 'Category'
  });
  return Category;
};
