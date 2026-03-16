require('dotenv').config();
const { Client } = require('pg');
const c = new Client({ connectionString: process.env.DATABASE_URL });

c.connect().then(async () => {
    const res = {};
    const providers = await c.query("SELECT id, name, email FROM provider WHERE name ILIKE '%carsspa%'");
    res.providers = providers.rows;

    if (providers.rows.length > 0) {
        const pId = providers.rows[0].id;
        const prices = await c.query("SELECT * FROM price_list WHERE provider_id = $1", [pId]);
        res.prices = prices.rows;

        const serviceIds = [...new Set(prices.rows.map(s => s.service_id))];
        if (serviceIds.length > 0) {
            const serviceDetails = await c.query(`SELECT id, service_name, is_active FROM services WHERE id IN (${serviceIds.join(',')})`);
            res.services = serviceDetails.rows;
        }
    } else {
        const allProviders = await c.query("SELECT id, name FROM provider");
        res.allProviders = allProviders.rows;
    }
    console.log(JSON.stringify(res, null, 2));
    process.exit();
}).catch(err => {
    console.error(err);
    process.exit(1);
});
