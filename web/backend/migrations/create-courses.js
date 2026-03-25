'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('courses', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        field: 'id',
      },
      courseId: {
        type: Sequelize.STRING,
        field: 'courseId',
        allowNull: false,
      },
      type: {
        type: Sequelize.STRING,
        field: 'type',
        allowNull: false,
      },
      name: {
        type: Sequelize.STRING,
        field: 'name',
        allowNull: false,
      },
      code: {
        type: Sequelize.STRING,
        field: 'code',
        allowNull: false,
      },
      note: {
        type: Sequelize.STRING,
        field: 'note',
        allowNull: true,
      },
      inCourse: {
        type: Sequelize.INTEGER,
        field: 'inCourse',
        allowNull: false,
      },
      applied: {
        type: Sequelize.INTEGER,
        field: 'applied',
        allowNull: false,
      },
      limit: {
        type: Sequelize.INTEGER,
        field: 'limit',
        allowNull: false,
      },
      position: {
        type: Sequelize.INTEGER,
        field: 'position',
        allowNull: false,
      },
      teachers: {
        type: Sequelize.STRING,
        field: 'teachers',
        allowNull: false,
      },
      language: {
        type: Sequelize.STRING,
        field: 'language',
        allowNull: false,
      },
      userId: {
        type: Sequelize.INTEGER,
        field: 'userId',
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
      AFTER INSERT ON courses
      FOR EACH ROW
      BEGIN
        UPDATE courses
        SET createdAt = DATETIME('now', 'localtime'),
            updatedAt = DATETIME('now', 'localtime')
        WHERE id = NEW.id;
      END;
    `);

    await queryInterface.sequelize.query(`
      CREATE TRIGGER IF NOT EXISTS set_localtime_on_update
      AFTER UPDATE ON courses
      FOR EACH ROW
      BEGIN
        UPDATE courses
        SET updatedAt = DATETIME('now', 'localtime')
        WHERE id = NEW.id;
      END;
    `);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('courses');
  },
};
