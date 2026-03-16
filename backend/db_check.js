require('dotenv').config();
const { Client } = require('pg');
const c = new Client({ connectionString: process.env.DATABASE_URL });
c.connect().then(async () => {
    const users = await c.query('SELECT id, email, role FROM users');
    console.log('USERS:', users.rows);
    const providers = await c.query('SELECT id, email FROM provider');
    console.log('PROVIDERS:', providers.rows);
    process.exit();
}).catch(console.error);
