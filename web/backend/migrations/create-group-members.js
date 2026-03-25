'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('groupMembers', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        field: 'id',
      },
      userId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      groupId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'groups',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
    });

    await queryInterface.sequelize.query(`
      CREATE TRIGGER IF NOT EXISTS set_localtime_on_insert
      AFTER INSERT ON groupMembers
      FOR EACH ROW
      BEGIN
        UPDATE groupMembers
        SET createdAt = DATETIME('now', 'localtime'),
            updatedAt = DATETIME('now', 'localtime')
        WHERE id = NEW.id;
      END;
    `);
  
    await queryInterface.sequelize.query(`
      CREATE TRIGGER IF NOT EXISTS set_localtime_on_update
      AFTER UPDATE ON groupMembers
      FOR EACH ROW
      BEGIN
        UPDATE groupMembers
        SET updatedAt = DATETIME('now', 'localtime')
        WHERE id = NEW.id;
      END;
    `);
    },

  async down(queryInterface) {
    await queryInterface.dropTable('groupMembers');
  },
};
