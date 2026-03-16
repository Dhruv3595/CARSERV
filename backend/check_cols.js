require('dotenv').config();
const pool = require('./db/db');

async function checkColumns() {
    try {
        const bookings = await pool.query(`SELECT column_name FROM information_schema.columns WHERE table_name = 'bookings'`);
        console.log('Bookings columns:', bookings.rows.map(r => r.column_name).join(', '));

        const priceList = await pool.query(`SELECT column_name FROM information_schema.columns WHERE table_name = 'price_list'`);
        console.log('Price_List columns:', priceList.rows.map(r => r.column_name).join(', '));

        const providerServices = await pool.query(`SELECT column_name FROM information_schema.columns WHERE table_name = 'provider_services'`);
        console.log('Provider_Services columns:', providerServices.rows.map(r => r.column_name).join(', '));
    } catch (e) {
        console.error(e);
    } finally {
        process.exit();
    }
}
checkColumns();
