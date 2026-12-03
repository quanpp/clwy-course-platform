'use strict';

module.exports = {
  async up(queryInterface) {
    const now = new Date();

    // 课程 1 有两章，课程 2 有一章 —— 这样测列表接口时能看出 courseId 筛选生效
    await queryInterface.bulkInsert('Chapters', [
      {
        name: '第一节 环境搭建',
        courseId: 1,
        rank: 1,
        createdAt: now,
        updatedAt: now
      },
      {
        name: '第二节 模板语法',
        courseId: 1,
        rank: 2,
        createdAt: now,
        updatedAt: now
      },
      {
        name: '第一节 Express 入门',
        courseId: 2,
        rank: 1,
        createdAt: now,
        updatedAt: now
      }
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('Chapters', null, {});
  }
};
