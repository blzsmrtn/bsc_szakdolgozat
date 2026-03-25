'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('users', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        field: 'id',
      },
      fullname: {
        type: Sequelize.STRING,
        field: 'fullname',
        allowNull: false,
      },
      email: {
        type: Sequelize.STRING,
        field: 'email',
        allowNull: false,
        unique: true,
      },
      password: {
        type: Sequelize.STRING,
        field: 'password',
        allowNull: false,
      },
      neptunCode: {
        type: Sequelize.STRING,
        field: 'neptunCode',
        allowNull: false,
        unique: true,
      },
      role: {
        type: Sequelize.STRING,
        field: 'role',
        allowNull: false,
        defaultValue: 'user',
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
      AFTER INSERT ON users
      FOR EACH ROW
      BEGIN
        UPDATE users
        SET createdAt = DATETIME('now', 'localtime'),
            updatedAt = DATETIME('now', 'localtime')
        WHERE id = NEW.id;
      END;
    `);

    await queryInterface.sequelize.query(`
    CREATE TRIGGER IF NOT EXISTS set_localtime_on_update
    AFTER UPDATE ON users
    FOR EACH ROW
    BEGIN
      UPDATE users
      SET updatedAt = DATETIME('now', 'localtime')
      WHERE id = NEW.id;
    END;
  `);
    await queryInterface.sequelize.query(`
      CREATE TRIGGER delete_group_if_empty
      AFTER DELETE ON groupMembers
      BEGIN
        DELETE FROM groupCourses
        WHERE addedBy = OLD.userId AND groupId = OLD.groupId;

        DELETE FROM groups
        WHERE id = OLD.groupId
          AND NOT EXISTS (
            SELECT 1 FROM groupMembers WHERE groupId = OLD.groupId
          );
      END;
    `);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('users');

    await queryInterface.sequelize.query(`
      DROP TRIGGER IF EXISTS cascade_delete_on_user;
    `);
  },
};
