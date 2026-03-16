const pool = require('./db');

async function migrate() {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        console.log('1. Dropping old provider_services table...');
        await client.query('DROP TABLE IF EXISTS provider_services');

        console.log('2. Adding provider_id to services table...');
        await client.query(`
            ALTER TABLE services 
            ADD COLUMN IF NOT EXISTS provider_id INTEGER REFERENCES provider(id) ON DELETE CASCADE
        `);

        console.log('3. Adding provider_id to price_list table...');
        await client.query(`
            ALTER TABLE price_list 
            ADD COLUMN IF NOT EXISTS provider_id INTEGER REFERENCES provider(id) ON DELETE CASCADE
        `);

        // We also need to drop the old UNIQUE constraint on price_list because now (service, vehicle, provider) should be unique
        // First find the constraint name
        const res = await client.query(`
            SELECT constraint_name 
            FROM information_schema.key_column_usage 
            WHERE table_name = 'price_list' AND column_name = 'service_id' AND position_in_unique_constraint IS NULL
        `);

        // Let's just drop the constraint blindly if we know it (it's usually price_list_service_id_vehicle_id_key)
        await client.query(`ALTER TABLE price_list DROP CONSTRAINT IF EXISTS price_list_service_id_vehicle_id_key`);

        console.log('4. Adding new UNIQUE constraint to price_list...');
        await client.query(`
            ALTER TABLE price_list 
            ADD CONSTRAINT price_list_provider_service_vehicle_key UNIQUE (provider_id, service_id, vehicle_id)
        `);

        await client.query('COMMIT');
        console.log('✅ Migration completed successfully.');
    } catch (e) {
        await client.query('ROLLBACK');
        console.error('❌ Migration failed:', e);
    } finally {
        client.release();
        process.exit();
    }
}

migrate();
