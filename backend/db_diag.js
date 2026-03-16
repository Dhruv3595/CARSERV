require('dotenv').config();
const { Pool } = require('pg');
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function check() {
    try {
        console.log('--- Database Diagnostic ---');
        
        const feedbackCount = await pool.query('SELECT COUNT(*) FROM feedback');
        console.log('Total feedbacks:', feedbackCount.rows[0].count);

        const feedbackSchema = await pool.query(`
            SELECT column_name, data_type 
            FROM information_schema.columns 
            WHERE table_name = 'feedback'
        `);
        console.log('Feedback columns:', feedbackSchema.rows.map(r => r.column_name).join(', '));

        const providerCount = await pool.query('SELECT COUNT(*) FROM provider');
        console.log('Total providers:', providerCount.rows[0].count);

        const feedbackSample = await pool.query('SELECT * FROM feedback LIMIT 5');
        console.log('Feedback sample:', JSON.stringify(feedbackSample.rows, null, 2));

        const orphanedUserFeedbacks = await pool.query(`
            SELECT COUNT(*) FROM feedback f
            LEFT JOIN users u ON f.user_id = u.id
            WHERE u.id IS NULL
        `);
        console.log('Feedbacks with orphaned user_id:', orphanedUserFeedbacks.rows[0].count);

    } catch (err) {
        console.error('Diagnostic failed:', err.message);
    } finally {
        pool.end();
    }
}

check();
