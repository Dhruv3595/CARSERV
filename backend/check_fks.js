require('dotenv').config();
const pool = require('./db/db');

async function checkFKs() {
    try {
        const query = `
            SELECT tc.table_name, kcu.column_name 
            FROM information_schema.table_constraints AS tc 
            JOIN information_schema.key_column_usage AS kcu 
              ON tc.constraint_name = kcu.constraint_name 
                 AND tc.table_schema = kcu.table_schema 
            JOIN information_schema.constraint_column_usage AS ccu 
              ON ccu.constraint_name = tc.constraint_name 
                 AND ccu.table_schema = tc.table_schema 
            WHERE tc.constraint_type = 'FOREIGN KEY' 
              AND ccu.table_name='provider';
        `;
        const res = await pool.query(query);
        console.log(JSON.stringify(res.rows, null, 2));
    } catch (e) {
        console.error(e);
    } finally {
        process.exit();
    }
}
checkFKs();
