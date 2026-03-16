require('dotenv').config();
const { Client } = require('pg');
const fs = require('fs');
const c = new Client({ connectionString: process.env.DATABASE_URL });

c.connect().then(async () => {
    const res = {};
    const prices = await c.query("SELECT * FROM price_list");
    res.prices = prices.rows;

    fs.writeFileSync('price_list_check.json', JSON.stringify(res, null, 2), 'utf8');
    process.exit();
}).catch(err => {
    console.error(err);
    process.exit(1);
});
