const express = require('express');
const router = express.Router();
const pool = require('../db/db');
const { auth, providerOnly, adminOnly } = require('../middleware/auth');

// Helper: get provider row for the logged-in user
const getProviderIdForUser = async (userEmail) => {
    const result = await pool.query('SELECT id FROM provider WHERE email = $1', [userEmail]);
    return result.rows[0]?.id || null;
};

// GET /api/services - all active global services (Public)
router.get('/', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM services WHERE is_active=1 AND is_global=1 ORDER BY id');
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// GET /api/services/admin/all - admin gets all services (global + provider-specific)
router.get('/admin/all', auth, adminOnly, async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT s.*, p.name as provider_name 
            FROM services s 
            LEFT JOIN provider p ON s.provider_id = p.id 
            ORDER BY s.is_global DESC, s.id
        `);
        res.json(result.rows);
    } catch (err) {
        console.error('Get all services error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

// POST /api/services/admin - admin creates global service
router.post('/admin', auth, adminOnly, async (req, res) => {
    try {
        const { serviceName, description, isActive } = req.body;
        const result = await pool.query(
            'INSERT INTO services (service_name, description, is_active, is_global) VALUES ($1, $2, $3, 1) RETURNING *',
            [serviceName, description, isActive ?? 1]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error('Create global service error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

// PUT /api/services/admin/:id - admin updates any service
router.put('/admin/:id', auth, adminOnly, async (req, res) => {
    try {
        const { serviceName, description, isActive } = req.body;
        const result = await pool.query(
            'UPDATE services SET service_name=$1, description=$2, is_active=$3 WHERE id=$4 RETURNING *',
            [serviceName, description, isActive, req.params.id]
        );
        if (result.rows.length === 0) return res.status(404).json({ message: 'Service not found' });
        res.json(result.rows[0]);
    } catch (err) {
        console.error('Update service error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

// DELETE /api/services/admin/:id - admin deletes any service
router.delete('/admin/:id', auth, adminOnly, async (req, res) => {
    try {
        await pool.query('DELETE FROM services WHERE id=$1', [req.params.id]);
        res.json({ message: 'Service deleted' });
    } catch (err) {
        console.error('Delete service error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

// GET /api/services/all - provider specific services
router.get('/all', auth, providerOnly, async (req, res) => {
    try {
        const providerId = await getProviderIdForUser(req.user.email);
        if (!providerId) return res.status(404).json({ message: 'Provider not found' });

        const result = await pool.query('SELECT * FROM services WHERE provider_id = $1 ORDER BY id', [providerId]);
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// POST /api/services - provider creating a new service
router.post('/', auth, providerOnly, async (req, res) => {
    try {
        const providerId = await getProviderIdForUser(req.user.email);
        if (!providerId) return res.status(404).json({ message: 'Provider not found' });

        const { serviceName, description, isActive } = req.body;
        const result = await pool.query(
            'INSERT INTO services (service_name, description, is_active, provider_id) VALUES ($1, $2, $3, $4) RETURNING *',
            [serviceName, description, isActive ?? 1, providerId]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// PUT /api/services/:id - provider updating their own service
router.put('/:id', auth, providerOnly, async (req, res) => {
    try {
        const providerId = await getProviderIdForUser(req.user.email);
        if (!providerId) return res.status(404).json({ message: 'Provider not found' });

        const { serviceName, description, isActive } = req.body;
        const result = await pool.query(
            'UPDATE services SET service_name=$1, description=$2, is_active=$3 WHERE id=$4 AND provider_id=$5 RETURNING *',
            [serviceName, description, isActive, req.params.id, providerId]
        );
        if (result.rows.length === 0) return res.status(404).json({ message: 'Service not found or unauthorized' });
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// DELETE /api/services/:id - provider deleting their own service
router.delete('/:id', auth, providerOnly, async (req, res) => {
    try {
        const providerId = await getProviderIdForUser(req.user.email);
        if (!providerId) return res.status(404).json({ message: 'Provider not found' });

        await pool.query('DELETE FROM services WHERE id=$1 AND provider_id=$2', [req.params.id, providerId]);
        res.json({ message: 'Service deleted' });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
