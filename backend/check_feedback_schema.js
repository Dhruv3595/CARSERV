require('dotenv').config();
const { Client } = require('pg');
const c = new Client({ connectionString: process.env.DATABASE_URL });

c.connect().then(async () => {
    const res = await c.query("SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'feedback'");
    console.log(JSON.stringify(res.rows, null, 2));
    process.exit();
}).catch(err => {
    console.error(err);
    process.exit(1);
});
