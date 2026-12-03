'use strict';

module.exports = {
  async up(queryInterface) {
    const now = new Date();

    // categoryId 必须是 Categories 表里真实存在的 id（前面灌的 1-5）
    // userId 必须是 Users 表里真实存在的 id（1 = admin，2 = zhangsan）
    await queryInterface.bulkInsert('Courses', [
      {
        name: 'Vue3 从入门到实战',
        categoryId: 1,
        userId: 1,
        recommended: 1,
        introductory: 1,
        content: 'Vue3 组合式 API、组件通信、路由与 Pinia 全解析。',
        createdAt: now,
        updatedAt: now
      },
      {
        name: 'Node.js 全栈开发',
        categoryId: 2,
        userId: 1,
        recommended: 1,
        introductory: 0,
        content: 'Express + Sequelize + MySQL，从接口到部署。',
        createdAt: now,
        updatedAt: now
      },
      {
        name: 'MySQL 必知必会',
        categoryId: 3,
        userId: 2,
        recommended: 0,
        introductory: 1,
        content: 'SQL 基础、索引原理与查询优化。',
        createdAt: now,
        updatedAt: now
      }
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('Courses', null, {});
  }
};
