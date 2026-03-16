const express = require('express');
const router = express.Router();
const pool = require('../db/db');
const { auth, adminOnly } = require('../middleware/auth');

// GET /api/vehicles - all active (public)
router.get('/', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM vehicle_list WHERE status=1 AND delete_flag=0 ORDER BY id'
        );
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// GET /api/vehicles/all - admin list (all including inactive)
router.get('/all', auth, adminOnly, async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM vehicle_list WHERE delete_flag=0 ORDER BY id'
        );
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// POST /api/vehicles - create (admin)
router.post('/', auth, adminOnly, async (req, res) => {
    try {
        const { name, status } = req.body;
        const existing = await pool.query(
            'SELECT id FROM vehicle_list WHERE name = $1 AND delete_flag=0', [name]
        );
        if (existing.rows.length > 0)
            return res.status(400).json({ message: 'Vehicle type already exists' });

        const result = await pool.query(
            'INSERT INTO vehicle_list (name, status, delete_flag) VALUES ($1, $2, 0) RETURNING *',
            [name, status || 1]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// PUT /api/vehicles/:id - update (admin)
router.put('/:id', auth, adminOnly, async (req, res) => {
    try {
        const { name, status } = req.body;
        const result = await pool.query(
            'UPDATE vehicle_list SET name=$1, status=$2, date_updated=NOW() WHERE id=$3 RETURNING *',
            [name, status, req.params.id]
        );
        if (result.rows.length === 0) return res.status(404).json({ message: 'Vehicle not found' });
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// DELETE /api/vehicles/:id - soft delete (admin)
router.delete('/:id', auth, adminOnly, async (req, res) => {
    try {
        await pool.query('UPDATE vehicle_list SET delete_flag=1 WHERE id=$1', [req.params.id]);
        res.json({ message: 'Vehicle type deleted' });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
