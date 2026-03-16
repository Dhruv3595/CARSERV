require('dotenv').config();
const { Client } = require('pg');
const fs = require('fs');
const c = new Client({ connectionString: process.env.DATABASE_URL });

c.connect().then(async () => {
    const res = {};
    const services = await c.query("SELECT id, service_name, provider_id, is_active FROM services ORDER BY service_name, id");
    res.services = services.rows;

    const vehicles = await c.query("SELECT id, name FROM vehicle_list ORDER BY name, id");
    res.vehicles = vehicles.rows;

    fs.writeFileSync('duplicates_report.json', JSON.stringify(res, null, 2), 'utf8');
    process.exit();
}).catch(err => {
    console.error(err);
    process.exit(1);
});
