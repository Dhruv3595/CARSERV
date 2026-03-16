require('dotenv').config();
const bcrypt = require('bcryptjs');
const pool = require('./db/db');

async function resetAdmin() {
    try {
        const hash = await bcrypt.hash('admin123', 10);
        await pool.query('UPDATE users SET password = $1 WHERE email = $2', [hash, 'admin@carwash.com']);
        console.log('Admin password successfully reset to admin123 for admin@carwash.com');
        process.exit(0);
    } catch (error) {
        console.error('Error resetting admin password:', error);
        process.exit(1);
    }
}

resetAdmin();
