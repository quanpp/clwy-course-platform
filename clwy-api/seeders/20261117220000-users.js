'use strict';
const bcrypt = require('bcryptjs');

module.exports = {
  async up(queryInterface) {
    const now = new Date();

    // ⚠️ 密码必须用 bcrypt 加密后再插入。
    // bulkInsert 是直接拼 SQL，不走模型，所以模型里的 set 不会生效。
    // 写明文的话，登录时 bcrypt.compareSync 一定失败。
    await queryInterface.bulkInsert('Users', [
      {
        email: 'admin@clwy.cn',
        username: 'admin',
        password: bcrypt.hashSync('123123', 8),
        nickname: '超级管理员',
        sex: 0,
        role: 100,
        createdAt: now,
        updatedAt: now
      },
      {
        email: 'zhangsan@clwy.cn',
        username: 'zhangsan',
        password: bcrypt.hashSync('123123', 8),
        nickname: '张三',
        sex: 0,
        role: 0,
        createdAt: now,
        updatedAt: now
      }
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('Users', null, {});
  }
};
