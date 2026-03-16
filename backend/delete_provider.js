require('dotenv').config();
const pool = require('./db/db');

async function run() {
    try {
        const email = 'pdhruvn3595@gmail.com';

        console.log(`Looking up provider by email: ${email}`);
        const provRes = await pool.query('SELECT id FROM provider WHERE email = $1', [email]);

        if (provRes.rows.length > 0) {
            const provId = provRes.rows[0].id;
            console.log(`Found provider ID: ${provId}. Deleting related records...`);

            await pool.query('DELETE FROM bookings WHERE provider_id = $1', [provId]);
            await pool.query('DELETE FROM price_list WHERE provider_id = $1', [provId]);
            await pool.query('DELETE FROM services WHERE provider_id = $1', [provId]);
            await pool.query('DELETE FROM provider WHERE id = $1', [provId]);
            console.log('Provider and related records deleted.');
        } else {
            console.log('Provider record not found.');
        }

        console.log(`Looking up user by email: ${email}`);
        const userRes = await pool.query('SELECT id FROM users WHERE email = $1', [email]);

        if (userRes.rows.length > 0) {
            const userId = userRes.rows[0].id;
            await pool.query('DELETE FROM users WHERE id = $1', [userId]);
            console.log('User record deleted successfully.');
        } else {
            console.log('User record not found.');
        }

    } catch (e) {
        console.error('Error:', e.message);
    } finally {
        process.exit();
    }
}

run();
