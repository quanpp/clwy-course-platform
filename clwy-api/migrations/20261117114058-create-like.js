'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Likes', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER.UNSIGNED
      },
      userId: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false
        // 【扩展】想加外键约束可以补：
        // references: { model: 'Users', key: 'id' },
        // onUpdate: 'CASCADE',
        // onDelete: 'CASCADE'   // 用户没了，他的点赞记录也没意义
      },
      courseId: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false
        // 【扩展】同理：
        // references: { model: 'Courses', key: 'id' },
        // onUpdate: 'CASCADE',
        // onDelete: 'CASCADE'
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
        { unique: true, fields: ['userId', 'courseId'] }
      ]
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Likes');
  }
};