'use strict';

module.exports = {
  async up(queryInterface) {
    const now = new Date();

    // 系统设置全表只保留这一条，接口只做查询和更新
    await queryInterface.bulkInsert('Settings', [
      {
        name: '长乐未央',
        logo: '',
        copyright: '© 长乐未央工作室',
        icp: '京ICP备00000000号',
        createdAt: now,
        updatedAt: now
      }
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('Settings', null, {});
  }
};
