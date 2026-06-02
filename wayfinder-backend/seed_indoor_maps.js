const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT, 10) || 5432,
  database: process.env.DB_NAME || 'wayfinder_db',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD,
});

async function runMigrationAndSeed() {
  const client = await pool.connect();
  try {
    console.log('Starting DB migration for indoor maps...');
    
    // Begin transaction
    await client.query('BEGIN');
    
    // 1. Alter maps table to support indoor routing fields
    console.log('Checking and adding building_id and floor_number columns to maps table...');
    await client.query('ALTER TABLE maps ADD COLUMN IF NOT EXISTS building_id VARCHAR(50);');
    await client.query('ALTER TABLE maps ADD COLUMN IF NOT EXISTS floor_number INTEGER;');
    console.log('✅ maps table altered successfully.');
    
    // 2. Clean up any existing floor plans for building '3' (KGiSL Building)
    console.log('Cleaning up existing maps for building 3...');
    await client.query("DELETE FROM maps WHERE building_id = '3';");
    
    // 3. Seed indoor maps
    const indoorMaps = [
      {
        name: 'KGiSL Building - First Floor',
        image_url: '/maps/kgisl_floor1.jpg',
        width: 1000,
        height: 1500,
        description: 'IT Building - First Floor Indoor Navigation Map',
        building_id: '3',
        floor_number: 1
      },
      {
        name: 'KGiSL Building - Second Floor',
        image_url: '/maps/kgisl_floor2.jpg',
        width: 1000,
        height: 1500,
        description: 'IT Tower - Second Floor Indoor Navigation Map',
        building_id: '3',
        floor_number: 2
      },
      {
        name: 'KGiSL Building - Third Floor',
        image_url: '/maps/kgisl_floor3.jpg',
        width: 1000,
        height: 1500,
        description: 'IT Tower - Third Floor Indoor Navigation Map',
        building_id: '3',
        floor_number: 3
      },
      {
        name: 'KGiSL Building - Fourth Floor',
        image_url: '/maps/kgisl_floor4.jpg',
        width: 1000,
        height: 1500,
        description: 'IT Tower - Fourth Floor Indoor Navigation Map',
        building_id: '3',
        floor_number: 4
      },
      {
        name: 'KGiSL Building - Fifth Floor',
        image_url: '/maps/kgisl_floor5.jpg',
        width: 1000,
        height: 1500,
        description: 'IT Tower - Fifth Floor Indoor Navigation Map',
        building_id: '3',
        floor_number: 5
      }
    ];
    
    console.log('Seeding indoor maps...');
    for (const map of indoorMaps) {
      await client.query(
        `INSERT INTO maps (name, image_url, width, height, description, building_id, floor_number)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [map.name, map.image_url, map.width, map.height, map.description, map.building_id, map.floor_number]
      );
      console.log(`Inserted map for floor ${map.floor_number}: ${map.name}`);
    }
    
    await client.query('COMMIT');
    console.log('✅ Indoor maps migration and seeding completed successfully!');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Error during indoor maps seeding:', err);
  } finally {
    client.release();
    await pool.end();
  }
}

runMigrationAndSeed();
