'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Like extends Model {
    static associate(models) {
      // 点赞表里同时有 userId 和 courseId，所以它对两边都是 belongsTo
      // 这张表本质就是"用户"和"课程"的多对多中间表
      Like.belongsTo(models.User, { as: 'user', foreignKey: 'userId' })
      Like.belongsTo(models.Course, { as: 'course', foreignKey: 'courseId' })
    }
  }
  Like.init({
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        notNull: { msg: '用户必须存在。' }
      }
    },
    courseId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        notNull: { msg: '课程必须存在。' }
      }
    }
  }, {
    sequelize,
    modelName: 'Like',
  });
  return Like;
};
