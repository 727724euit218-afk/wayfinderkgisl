const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT, 10) || 5432,
  database: process.env.DB_NAME || 'wayfinder_db',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD,
});

async function saveMapData() {
  const client = await pool.connect();
  try {
    console.log('Starting map data migration...');
    
    // dynamically import the ES6 module from frontend
    const campusDataPath = path.resolve(__dirname, '../wayfinder-frontend/src/components/CampusMap/campusData.js');
    
    // We need to read the file and convert it to a format we can require/eval, 
    // or just use dynamic import if Node supports it.
    // Node.js supports dynamic import for ES modules, but we'll create a temp CommonJS file to be safe.
    
    const fileContent = fs.readFileSync(campusDataPath, 'utf8');
    const cjsContent = fileContent.replace(/export const/g, 'exports.');
    
    const tempPath = path.resolve(__dirname, 'tempCampusData.js');
    fs.writeFileSync(tempPath, cjsContent);
    
    const campusData = require('./tempCampusData.js');
    
    await client.query('BEGIN');
    
    // 1. Create or get the Map record
    let mapRes = await client.query('SELECT id FROM maps WHERE name = $1', ['KGISL Campus Map']);
    let mapId;
    
    if (mapRes.rows.length > 0) {
      mapId = mapRes.rows[0].id;
      console.log('Map already exists, deleting old nodes and edges...');
      await client.query('DELETE FROM map_nodes WHERE map_id = $1', [mapId]);
      await client.query('DELETE FROM map_edges WHERE map_id = $1', [mapId]);
    } else {
      console.log('Creating new Map record...');
      const insertMap = await client.query(`
        INSERT INTO maps (name, image_url, width, height, description) 
        VALUES ($1, $2, $3, $4, $5) RETURNING id
      `, ['KGISL Campus Map', '/assets/campus_map.jpg', 855, 1079, 'Primary KGISL Campus Map']);
      mapId = insertMap.rows[0].id;
    }
    
    let nodesCount = 0;
    
    // 2. Insert Landmarks
    for (const lm of campusData.landmarks) {
      await client.query(`
        INSERT INTO map_nodes (map_id, node_id, node_type, name, category, description, x_coordinate, y_coordinate)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      `, [mapId, String(lm.id), 'landmark', lm.name, lm.category, lm.description, lm.position[0], lm.position[1]]);
      nodesCount++;
    }
    
    // 3. Insert Junctions
    for (const j of campusData.junctions) {
      await client.query(`
        INSERT INTO map_nodes (map_id, node_id, node_type, name, x_coordinate, y_coordinate)
        VALUES ($1, $2, $3, $4, $5, $6)
      `, [mapId, j.id, 'junction', j.id, j.position[0], j.position[1]]);
      nodesCount++;
    }
    console.log(`Inserted ${nodesCount} nodes.`);
    
    let edgesCount = 0;
    
    // 4. Insert Junction Edges
    for (const edge of campusData.junctionEdges) {
      await client.query(`
        INSERT INTO map_edges (map_id, from_node, to_node, distance)
        VALUES ($1, $2, $3, $4)
      `, [mapId, edge.from, edge.to, edge.distance]);
      edgesCount++;
    }
    
    // 5. Insert Landmark Access Edges
    for (const access of campusData.landmarkAccess) {
      await client.query(`
        INSERT INTO map_edges (map_id, from_node, to_node, distance)
        VALUES ($1, $2, $3, $4)
      `, [mapId, String(access.landmark), access.junction, access.distance]);
      edgesCount++;
    }
    
    console.log(`Inserted ${edgesCount} edges.`);
    
    await client.query('COMMIT');
    console.log('✅ Map data successfully saved to the database!');
    
    // cleanup
    fs.unlinkSync(tempPath);
    
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Error migrating map data:', err);
  } finally {
    client.release();
    pool.end();
  }
}

saveMapData();
