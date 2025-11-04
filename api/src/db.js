// api/src/db.js
const knex = require('knex');
const config = require('../knexfile').development;
const db = knex(config);

async function migrate() {
  const hasUsers = await db.schema.hasTable('users');
  if (!hasUsers) {
    await db.schema.createTable('users', table => {
      table.increments('id').primary();
      table.string('email').notNullable().unique();
      table.string('password').notNullable();
      table.timestamps(true, true);
    });
  }

  const hasTasks = await db.schema.hasTable('tasks');
  if (!hasTasks) {
    await db.schema.createTable('tasks', table => {
      table.increments('id').primary();
      table.string('title').notNullable();
      table.text('description');
      table.boolean('completed').notNullable().defaultTo(false);
      table.integer('user_id').unsigned().references('id').inTable('users').onDelete('CASCADE');
      table.timestamps(true, true);
    });
  }
}

module.exports = { db, migrate };
