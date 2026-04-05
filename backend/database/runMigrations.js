const fs = require('fs');
const path = require('path');

const { pool } = require('../src/config/database');

const migrationsDirectory = path.join(__dirname, 'migrations');

async function ensureMigrationTable(client) {
  await client.query(`
    CREATE TABLE IF NOT EXISTS app_migrations (
      id SERIAL PRIMARY KEY,
      name VARCHAR(255) NOT NULL UNIQUE,
      executed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);
}

async function getAppliedMigrations(client) {
  const result = await client.query('SELECT name FROM app_migrations ORDER BY name');
  return new Set(result.rows.map((row) => row.name));
}

async function applyMigration(client, fileName) {
  const filePath = path.join(migrationsDirectory, fileName);
  const sql = fs.readFileSync(filePath, 'utf-8');

  await client.query('BEGIN');

  try {
    await client.query(sql);
    await client.query('INSERT INTO app_migrations (name) VALUES ($1)', [fileName]);
    await client.query('COMMIT');
    console.log(`Migracao aplicada: ${fileName}`);
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  }
}

async function runMigrations() {
  const client = await pool.connect();

  try {
    await ensureMigrationTable(client);

    const files = fs
      .readdirSync(migrationsDirectory)
      .filter((file) => file.endsWith('.sql'))
      .sort();

    const applied = await getAppliedMigrations(client);

    for (const fileName of files) {
      if (!applied.has(fileName)) {
        await applyMigration(client, fileName);
      }
    }

    console.log('Migracoes concluídas.');
  } finally {
    client.release();
    await pool.end();
  }
}

runMigrations().catch((error) => {
  console.error('Falha ao executar migracoes:', error.message);
  process.exitCode = 1;
});
