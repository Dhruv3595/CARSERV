const express = require('express');
const router = express.Router();
const pool = require('../db/db');
const { auth, providerOnly } = require('../middleware/auth');

// Helper: get provider row for the logged-in user
const getProviderIdForUser = async (userEmail) => {
    const result = await pool.query('SELECT id FROM provider WHERE email = $1', [userEmail]);
    return result.rows[0]?.id || null;
};

// GET /api/prices - provider specific price list
router.get('/', auth, providerOnly, async (req, res) => {
    try {
        const providerId = await getProviderIdForUser(req.user.email);
        if (!providerId) return res.status(404).json({ message: 'Provider not found' });

        const result = await pool.query(`
      SELECT pl.id, s.service_name, v.name as vehicle_name, pl.price, pl.status,
             pl.service_id, pl.vehicle_id
      FROM price_list pl
      JOIN services s ON pl.service_id = s.id
      JOIN vehicle_list v ON pl.vehicle_id = v.id
      WHERE pl.provider_id = $1
      ORDER BY pl.id
    `, [providerId]);
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// GET /api/prices/services-by-vehicle/:providerId/:vehicleId - public get services and prices for a specific provider & vehicle combo
router.get('/services-by-vehicle/:providerId/:vehicleId', async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT pl.id as price_id, s.id, s.service_name, pl.price
       FROM price_list pl
       JOIN services s ON pl.service_id = s.id
       WHERE pl.provider_id = $1 AND pl.vehicle_id = $2 AND pl.status = 1 AND s.is_active = 1
       ORDER BY s.id`,
            [req.params.providerId, req.params.vehicleId]
        );
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// GET /api/prices/price/:providerId/:vehicleId/:serviceId - public get specific price
router.get('/price/:providerId/:vehicleId/:serviceId', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT price FROM price_list WHERE provider_id=$1 AND vehicle_id=$2 AND service_id=$3',
            [req.params.providerId, req.params.vehicleId, req.params.serviceId]
        );
        if (result.rows.length === 0) return res.status(404).json({ price: 0 });
        res.json({ price: result.rows[0].price });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// POST /api/prices - provider adds a new price
router.post('/', auth, providerOnly, async (req, res) => {
    try {
        const providerId = await getProviderIdForUser(req.user.email);
        if (!providerId) return res.status(404).json({ message: 'Provider not found' });

        const { serviceId, vehicleId, price, status } = req.body;
        const existing = await pool.query(
            'SELECT id FROM price_list WHERE provider_id=$1 AND service_id=$2 AND vehicle_id=$3',
            [providerId, serviceId, vehicleId]
        );
        if (existing.rows.length > 0)
            return res.status(400).json({ message: 'Price already set for this service and vehicle combination' });

        const result = await pool.query(
            'INSERT INTO price_list (provider_id, service_id, vehicle_id, price, status) VALUES ($1,$2,$3,$4,$5) RETURNING *',
            [providerId, serviceId, vehicleId, price, status ?? 1]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// PUT /api/prices/:id - provider updates a price
router.put('/:id', auth, providerOnly, async (req, res) => {
    try {
        const providerId = await getProviderIdForUser(req.user.email);
        if (!providerId) return res.status(404).json({ message: 'Provider not found' });

        const { price, status } = req.body;
        const result = await pool.query(
            'UPDATE price_list SET price=$1, status=$2 WHERE id=$3 AND provider_id=$4 RETURNING *',
            [price, status, req.params.id, providerId]
        );
        if (result.rows.length === 0) return res.status(404).json({ message: 'Price not found or unauthorized' });
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// DELETE /api/prices/:id - provider deletes a price
router.delete('/:id', auth, providerOnly, async (req, res) => {
    try {
        const providerId = await getProviderIdForUser(req.user.email);
        if (!providerId) return res.status(404).json({ message: 'Provider not found' });

        await pool.query('DELETE FROM price_list WHERE id=$1 AND provider_id=$2', [req.params.id, providerId]);
        res.json({ message: 'Price deleted' });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
