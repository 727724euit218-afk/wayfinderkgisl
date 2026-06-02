const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT, 10) || 5432,
  database: process.env.DB_NAME || 'wayfinder_db',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD,
});

async function run() {
  try {
    const buildings = await pool.query('SELECT * FROM buildings');
    console.log('=== ALL BUILDINGS ===');
    console.log(JSON.stringify(buildings.rows, null, 2));

    const maps = await pool.query('SELECT * FROM maps');
    console.log('=== ALL MAPS ===');
    console.log(JSON.stringify(maps.rows, null, 2));
  } catch (err) {
    console.error(err);
  } finally {
    await pool.end();
  }
}

run();
