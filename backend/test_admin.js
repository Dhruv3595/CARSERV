require('dotenv').config();
const pool = require('./db/db');

async function checkAdmins() {
    try {
        const res = await pool.query('SELECT id, email, role, status FROM users WHERE role = 2');
        console.log(JSON.stringify(res.rows, null, 2));
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

checkAdmins();
