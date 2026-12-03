'use strict';
const {
  Model
} = require('sequelize');
const bcrypt = require('bcryptjs');
// set 里抛的错不会被 Sequelize 包成 SequelizeValidationError，
// 所以这里必须用自定义错误类，否则会掉进 failure() 的最后分支变成 500
const { BadRequestError } = require('../utils/response');

module.exports = (sequelize, DataTypes) => {
  class User extends Model {
    static associate(models) {
      // 一个用户可以发布多门课程
      User.hasMany(models.Course, { as: 'courses', foreignKey: 'userId' })

      // 多对多：一个用户能赞多门课，一门课能被多个用户赞
      // through 指定中间表，foreignKey 是本表在中间表里的字段
      // 加上之后会自动获得 user.getLikeCourses() 方法，前台"我赞过的课"要用
      User.belongsToMany(models.Course, {
        through: models.Like,
        foreignKey: 'userId',
        otherKey: 'courseId',
        as: 'likeCourses'
      })
    }
  }
  User.init({
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: { msg: '邮箱不能为空。' },
        isEmail: { msg: '邮箱格式不正确。' },
        async isUnique(value) {
          const user = await User.findOne({ where: { email: value } })
          // 排除自己：更新时只改昵称不改邮箱，否则会误报"邮箱已存在"
          if (user && user.id !== this.id) {
            throw new Error('邮箱已存在，请更换。')
          }
        }
      }
    },
    username: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: { msg: '用户名不能为空。' },
        len: { args: [2, 20], msg: '用户名长度为 2 到 20 个字符。' },
        async isUnique(value) {
          const user = await User.findOne({ where: { username: value } })
          if (user && user.id !== this.id) {
            throw new Error('用户名已存在，请更换。')
          }
        }
      }
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notNull: { msg: '密码不能为空。' },
        notEmpty: { msg: '密码不能为空。' }
      },
      // set 会在 create 和 update 时自动调用，所以加密只写这一处
      set(value) {
        // 空值直接写回，交给 notEmpty 报错，避免 undefined.length 抛 TypeError
        if (!value) {
          this.setDataValue('password', value)
          return
        }
        // 长度校验必须在加密之前：bcrypt 密文固定 60 位，
        // 先加密再校验长度的话永远都能通过
        if (value.length < 6) {
          throw new BadRequestError('密码长度不能少于 6 位。')
        }
        this.setDataValue('password', bcrypt.hashSync(value, 8))
      }
    },
    nickname: DataTypes.STRING,
    avatar: DataTypes.STRING,
    sex: {
      type: DataTypes.TINYINT,
      allowNull: false,
      defaultValue: 2,
      validate: {
        isIn: {
          args: [[0, 1, 2]],
          msg: '性别必须是 0（男）、1（女）、2（未选择）。'
        }
      }
    },
    company: DataTypes.STRING,
    introduce: DataTypes.STRING,
    role: {
      type: DataTypes.TINYINT,
      allowNull: false,
      defaultValue: 0,
      validate: {
        isIn: {
          args: [[0, 100]],
          msg: '用户组必须是 0（普通用户）或 100（管理员）。'
        }
      }
    }
  }, {
    sequelize,
    modelName: 'User'
  });
  return User;
};
