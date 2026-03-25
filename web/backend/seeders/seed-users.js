const bcrypt = require('bcrypt');

module.exports = {
  up: async (queryInterface) => {
    const hashedPassword = await bcrypt.hash('Password123*', 10);

    await queryInterface.bulkInsert('users', [
      {
        fullname: 'admin',
        email: 'admin@admin.com',
        password: hashedPassword,
        neptunCode: 'XYZ789',
        role: 'admin',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        fullname: 'user',
        email: 'user@user.com',
        password: hashedPassword,
        neptunCode: 'ABC123',
        role: 'user',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);
  },

  down: async (queryInterface) => {
    await queryInterface.bulkDelete('users', {
      email: ['admin@admin.com', 'user@user.com'],
    });
  },
};
