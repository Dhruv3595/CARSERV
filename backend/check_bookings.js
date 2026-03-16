require('dotenv').config();
const { Client } = require('pg');
const fs = require('fs');
const c = new Client({ connectionString: process.env.DATABASE_URL });

c.connect().then(async () => {
    const res = {};
    const bookings = await c.query("SELECT id, service_id, vehicle_type_id FROM bookinglist");
    res.bookings = bookings.rows;

    fs.writeFileSync('bookings_check.json', JSON.stringify(res, null, 2), 'utf8');
    process.exit();
}).catch(err => {
    console.error(err);
    process.exit(1);
});
