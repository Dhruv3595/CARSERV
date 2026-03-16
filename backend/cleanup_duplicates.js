require('dotenv').config();
const { Client } = require('pg');
const c = new Client({ connectionString: process.env.DATABASE_URL });

async function cleanup() {
    await c.connect();
    try {
        await c.query('BEGIN');

        console.log('--- Cleaning up vehicle_list ---');
        // Get all unique names and their master IDs (lowest ID)
        const vehicles = await c.query('SELECT name, MIN(id) as master_id FROM vehicle_list GROUP BY name');
        for (const row of vehicles.rows) {
            const { name, master_id } = row;
            console.log(`Mastering Vehicle: "${name}" (ID: ${master_id})`);
            
            // Update prices
            await c.query('UPDATE price_list SET vehicle_id = $1 WHERE vehicle_id IN (SELECT id FROM vehicle_list WHERE name = $2 AND id != $1)', [master_id, name]);
            
            // Update bookings
            await c.query('UPDATE bookinglist SET vehicle_type_id = $1 WHERE vehicle_type_id IN (SELECT id FROM vehicle_list WHERE name = $2 AND id != $1)', [master_id, name]);
            
            // Delete duplicates
            await c.query('DELETE FROM vehicle_list WHERE name = $2 AND id != $1', [master_id, name]);
        }

        console.log('\n--- Cleaning up services ---');
        // Get all unique service names and their master IDs (lowest ID)
        const services = await c.query('SELECT service_name, MIN(id) as master_id FROM services GROUP BY service_name');
        for (const row of services.rows) {
            const { service_name, master_id } = row;
            console.log(`Mastering Service: "${service_name}" (ID: ${master_id})`);
            
            // Update prices
            await c.query('UPDATE price_list SET service_id = $1 WHERE service_id IN (SELECT id FROM services WHERE service_name = $2 AND id != $1)', [master_id, service_name]);
            
            // Update bookings
            await c.query('UPDATE bookinglist SET service_id = $1 WHERE service_id IN (SELECT id FROM services WHERE service_name = $2 AND id != $1)', [master_id, service_name]);
            
            // Delete duplicates
            await c.query('DELETE FROM services WHERE service_name = $2 AND id != $1', [master_id, service_name]);
        }

        await c.query('COMMIT');
        console.log('\nCleanup successful!');
    } catch (err) {
        await c.query('ROLLBACK');
        console.error('Cleanup failed:', err);
    } finally {
        await c.end();
    }
}

cleanup();
