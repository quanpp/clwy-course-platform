'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Courses', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER.UNSIGNED
      },
      name: {
        type: Sequelize.STRING,
        allowNull: false
      },
      image: {
        type: Sequelize.STRING
      },
      recommended: {
        type: Sequelize.TINYINT,
        allowNull: false,
        defaultValue: 0
      },
      introductory: {
        type: Sequelize.TINYINT,
        allowNull: false,
        defaultValue: 0
      },
      likesCount: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        defaultValue: 0
      },
      chaptersCount: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        defaultValue: 0
      },
      content: {
        type: Sequelize.TEXT
      },
      categoryId: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false
        // 【扩展】课程里只加索引（保证查询快），不建外键约束。
        // 想让数据库强制校验"categoryId 必须是真实存在的分类"，可以补上：
        //
        // references: {
        //   model: 'Categories',   // 注意写表名（复数），不是模型名 Category
        //   key: 'id'
        // },
        // onUpdate: 'CASCADE',
        // onDelete: 'RESTRICT'    // 有子记录就拒绝删，比 CASCADE 安全
        //
        // 代价：插入不存在的分类会被数据库直接拒绝（SequelizeForeignKeyConstraintError）；
        // 迁移顺序必须"被引用的表先建"，回滚顺序必须反过来。
      },
      userId: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    }, {
      indexes: [
        { fields: ['categoryId'] },
        { fields: ['userId'] }
      ]
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Courses');
  }
};