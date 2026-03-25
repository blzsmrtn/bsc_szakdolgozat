'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('groupCourses', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        field: 'id',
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
      courseString: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      addedBy: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'users',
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
      AFTER INSERT ON groupCourses
      FOR EACH ROW
      BEGIN
        UPDATE groupCourses
        SET createdAt = DATETIME('now', 'localtime'),
            updatedAt = DATETIME('now', 'localtime')
        WHERE id = NEW.id;
      END;
    `);

    await queryInterface.sequelize.query(`
      CREATE TRIGGER IF NOT EXISTS set_localtime_on_update
      AFTER UPDATE ON groupCourses
      FOR EACH ROW
      BEGIN
        UPDATE groupCourses
        SET updatedAt = DATETIME('now', 'localtime')
        WHERE id = NEW.id;
      END;
    `);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('groupCourses');
  },
};
