require('dotenv').config();
const pool = require('./db/db');

async function checkCols() {
    try {
        const providerCols = await pool.query(\"SELECT column_name FROM information_schema.columns WHERE table_name = 'provider'\");
        console.log('Provider columns:', providerCols.rows.map(r => r.column_name).join(', '));
    } catch (e) {
        console.error(e);
    } finally {
        process.exit();
    }
}
checkCols();
