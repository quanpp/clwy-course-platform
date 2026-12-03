'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Chapter extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // 章节表里有 courseId，所以章节 belongsTo 课程
      // 反过来课程 hasMany 章节，等前台章节详情要用时再补
      Chapter.belongsTo(models.Course, { as: 'course', foreignKey: 'courseId' })
    }
  }
  Chapter.init({
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: { msg: '章节名称不能为空。' },
        len: { args: [2, 50], msg: '章节名称长度为 2 到 50 个字符。' }
      }
    },
    content: DataTypes.TEXT,
    video: DataTypes.STRING,
    rank: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        isInt: { msg: '排序值必须是整数。' },
        positive(value) {
          if (value <= 0) throw new Error('排序值从 1 开始，不能为 0 或负数。')
        }
      }
    },
    courseId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        notNull: { msg: '所属课程必须选择。' },
        async isPresent(value) {
          const course = await sequelize.models.Course.findByPk(value)
          if (!course) throw new Error(`ID 为 ${value} 的课程不存在。`)
        }
      }
    }
  }, {
    sequelize,
    modelName: 'Chapter',
  });
  return Chapter;
};
