require('dotenv').config();
const { Client } = require('pg');
const c = new Client({ connectionString: process.env.DATABASE_URL });

c.connect().then(async () => {
    try {
        await c.query('BEGIN');
        
        console.log('--- Altering feedback table ---');
        await c.query('ALTER TABLE feedback ADD COLUMN provider_id INTEGER REFERENCES provider(id)');
        await c.query('ALTER TABLE feedback ADD COLUMN rating INTEGER CHECK (rating >= 1 AND rating <= 5)');
        
        await c.query('COMMIT');
        console.log('Database updated successfully!');
    } catch (err) {
        await c.query('ROLLBACK');
        console.error('Migration failed:', err.message);
    } finally {
        process.exit();
    }
}).catch(err => {
    console.error(err);
    process.exit(1);
});
