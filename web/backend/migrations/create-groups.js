'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('groups', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        field: 'id',
      },
      code: {
        type: Sequelize.STRING,
        field: 'code',
        allowNull: false,
      },
      createdAt: {
        type: Sequelize.DATE,
        field: 'createdAt',
        allowNull: false,
      },
      updatedAt: {
        type: Sequelize.DATE,
        field: 'updatedAt',
        allowNull: false,
      },
    });

    await queryInterface.sequelize.query(`
            CREATE TRIGGER IF NOT EXISTS set_localtime_on_insert
            AFTER INSERT ON groups
            FOR EACH ROW
            BEGIN
              UPDATE groups
              SET createdAt = DATETIME('now', 'localtime'),
                  updatedAt = DATETIME('now', 'localtime')
              WHERE id = NEW.id;
            END;
          `);

    await queryInterface.sequelize.query(`
            CREATE TRIGGER IF NOT EXISTS set_localtime_on_update
            AFTER UPDATE ON groups
            FOR EACH ROW
            BEGIN
              UPDATE groups
              SET updatedAt = DATETIME('now', 'localtime')
              WHERE id = NEW.id;
            END;
          `);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('groups');
  },
};
