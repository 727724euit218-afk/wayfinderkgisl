require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT, 10) || 5432,
  database: process.env.DB_NAME || 'wayfinder_db',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD,
});

const runSchema = async () => {
  try {
    console.log('Creating base schema...');

    await pool.query(`
      CREATE TABLE IF NOT EXISTS location_categories (
        id            UUID DEFAULT gen_random_uuid() PRIMARY KEY,
        name          VARCHAR(100) NOT NULL UNIQUE,
        color         VARCHAR(20)  DEFAULT '#6B7280',
        display_order INTEGER      DEFAULT 0,
        created_at    TIMESTAMP    DEFAULT NOW(),
        updated_at    TIMESTAMP    DEFAULT NOW()
      );
    `);
    console.log('✅ location_categories');

    await pool.query(`
      CREATE TABLE IF NOT EXISTS buildings (
        id               UUID DEFAULT gen_random_uuid() PRIMARY KEY,
        name             VARCHAR(255) NOT NULL,
        block_identifier VARCHAR(50),
        total_floors     INTEGER      DEFAULT 1,
        description      TEXT,
        created_at       TIMESTAMP    DEFAULT NOW(),
        updated_at       TIMESTAMP    DEFAULT NOW()
      );
    `);
    console.log('✅ buildings');

    await pool.query(`
      CREATE TABLE IF NOT EXISTS locations (
        id            UUID DEFAULT gen_random_uuid() PRIMARY KEY,
        name          VARCHAR(255) NOT NULL,
        building_id   UUID REFERENCES buildings(id) ON DELETE SET NULL,
        category_id   UUID REFERENCES location_categories(id) ON DELETE SET NULL,
        floor_number  INTEGER   DEFAULT 0,
        is_visible    BOOLEAN   DEFAULT true,
        description   TEXT,
        location_type VARCHAR(50),
        area          VARCHAR(100),
        x_coordinate  FLOAT,
        y_coordinate  FLOAT,
        created_at    TIMESTAMP DEFAULT NOW(),
        updated_at    TIMESTAMP DEFAULT NOW()
      );
    `);
    console.log('✅ locations');

    await pool.query(`
      CREATE TABLE IF NOT EXISTS landmarks (
        id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
        name        VARCHAR(255) NOT NULL,
        description TEXT,
        building_id UUID REFERENCES buildings(id) ON DELETE SET NULL,
        category    VARCHAR(100),
        status      VARCHAR(20)  DEFAULT 'active',
        created_at  TIMESTAMP    DEFAULT NOW(),
        updated_at  TIMESTAMP    DEFAULT NOW()
      );
    `);
    console.log('✅ landmarks');

    await pool.query(`
      CREATE TABLE IF NOT EXISTS navigation_routes (
        id               UUID DEFAULT gen_random_uuid() PRIMARY KEY,
        name             VARCHAR(255) NOT NULL,
        description      TEXT,
        from_location_id UUID REFERENCES locations(id) ON DELETE CASCADE,
        to_location_id   UUID REFERENCES locations(id) ON DELETE CASCADE,
        route_type       VARCHAR(50) DEFAULT 'general',
        status           VARCHAR(20) DEFAULT 'active',
        created_at       TIMESTAMP   DEFAULT NOW(),
        updated_at       TIMESTAMP   DEFAULT NOW()
      );
    `);
    console.log('✅ navigation_routes');

    await pool.query(`
      CREATE TABLE IF NOT EXISTS qr_codes (
        id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
        name        VARCHAR(255) NOT NULL,
        description TEXT,
        location_id UUID REFERENCES locations(id) ON DELETE CASCADE,
        qr_data     TEXT,
        category    VARCHAR(100),
        status      VARCHAR(20) DEFAULT 'active',
        created_at  TIMESTAMP   DEFAULT NOW(),
        updated_at  TIMESTAMP   DEFAULT NOW()
      );
    `);
    console.log('✅ qr_codes');

    await pool.query(`
      CREATE TABLE IF NOT EXISTS qr_scans (
        id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
        qr_code_id  UUID REFERENCES qr_codes(id) ON DELETE CASCADE,
        scanned_at  TIMESTAMP DEFAULT NOW(),
        device_type VARCHAR(50),
        user_agent  TEXT
      );
    `);
    console.log('✅ qr_scans');

    await pool.query(`
      CREATE TABLE IF NOT EXISTS maps (
        id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
        name        VARCHAR(255) NOT NULL,
        image_url   TEXT,
        width       INTEGER,
        height      INTEGER,
        description TEXT,
        created_at  TIMESTAMP DEFAULT NOW(),
        updated_at  TIMESTAMP DEFAULT NOW()
      );
    `);
    console.log('✅ maps');

    await pool.query(`
      CREATE TABLE IF NOT EXISTS map_nodes (
        id           UUID DEFAULT gen_random_uuid() PRIMARY KEY,
        map_id       UUID REFERENCES maps(id) ON DELETE CASCADE,
        node_id      VARCHAR(50) NOT NULL,
        node_type    VARCHAR(20) NOT NULL,
        name         VARCHAR(255),
        category     VARCHAR(100),
        description  TEXT,
        x_coordinate FLOAT,
        y_coordinate FLOAT,
        created_at   TIMESTAMP DEFAULT NOW(),
        updated_at   TIMESTAMP DEFAULT NOW()
      );
    `);
    console.log('✅ map_nodes');

    await pool.query(`
      CREATE TABLE IF NOT EXISTS map_edges (
        id         UUID DEFAULT gen_random_uuid() PRIMARY KEY,
        map_id     UUID REFERENCES maps(id) ON DELETE CASCADE,
        from_node  VARCHAR(50) NOT NULL,
        to_node    VARCHAR(50) NOT NULL,
        distance   FLOAT,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `);
    console.log('✅ map_edges');

    console.log('\n✅ All tables created successfully!');
  } catch (err) {
    console.error('Schema creation failed:', err.message);
    process.exit(1);
  } finally {
    await pool.end();
  }
};

runSchema();
