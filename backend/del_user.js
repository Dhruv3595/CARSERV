require('dotenv').config();
const { Client } = require('pg');
const c = new Client({ connectionString: process.env.DATABASE_URL });

c.connect().then(async () => {
    // Find all users except admin
    const users = await c.query("SELECT id, email, fname FROM users WHERE email LIKE '%pdhr%' OR email LIKE '%pdhruv%'");
    console.log('Found matching users:', users.rows);

    if (users.rows.length > 0) {
        for (let u of users.rows) {
            await c.query('DELETE FROM users WHERE id = $1', [u.id]);
            console.log(`Deleted user: ${u.email}`);
        }
    } else {
        const allUsers = await c.query("SELECT id, email FROM users WHERE role = 1");
        console.log('All normal users:', allUsers.rows);
        if (allUsers.rows.length > 0) {
            for (let u of allUsers.rows) {
                await c.query('DELETE FROM users WHERE id = $1', [u.id]);
                console.log(`Deleted user: ${u.email}`);
            }
        }
    }
    process.exit();
}).catch(console.error);
