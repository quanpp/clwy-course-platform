'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Course extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // 有外键的一方用 belongsTo：课程表里有 categoryId、userId,外键约束，避免孤儿记录，但是性能开销大
      // as 是别名，查询时 include 里要用同一个名字
      Course.belongsTo(models.Category, { as: 'category', foreignKey: 'categoryId' })
      Course.belongsTo(models.User, { as: 'user', foreignKey: 'userId' })

      // 课程下面有很多章节，课程没有外键，是被指向的一方，所以用 hasMany
      // 别名用复数 chapters，前台课程详情要 include 它
      Course.hasMany(models.Chapter, { as: 'chapters', foreignKey: 'courseId' })

      // 多对多的另一半。两边都要声明，否则关联查询会报 "is not associated"
      Course.belongsToMany(models.User, {
        through: models.Like,
        foreignKey: 'courseId',
        otherKey: 'userId',
        as: 'likeUsers'
      })
    }
  }
  Course.init({
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: { msg: '课程名称不能为空。' },
        len: { args: [2, 100], msg: '课程名称长度为 2 到 100 个字符。' }
      }
    },
    image: DataTypes.STRING,
    recommended: DataTypes.TINYINT,
    introductory: DataTypes.TINYINT,
    likesCount: DataTypes.INTEGER,
    chaptersCount: DataTypes.INTEGER,
    content: DataTypes.TEXT,
    categoryId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        notNull: { msg: '所属分类必须选择。' },
        // 自定义校验器：真的去 Categories 表查一下，防止传入不存在的分类 id
        // 注意这里要写 sequelize.models.Category，因为验证执行时 models 参数还没传进来
        async isPresent(value) {
          const category = await sequelize.models.Category.findByPk(value)
          if (!category) throw new Error(`ID 为 ${value} 的分类不存在。`)
        }
      }
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        notNull: { msg: '发布者必须存在。' }
        // 【扩展】课程里只给 categoryId 写了 isPresent，userId 同样需要。
        // 等做完登录认证，这个字段会改成从 req.user.id 取，不再接受前端传。
      }
    }
  }, {
    sequelize,
    modelName: 'Course',
  });
  return Course;
};
