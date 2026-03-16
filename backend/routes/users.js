const express = require('express');
const router = express.Router();
const pool = require('../db/db');
const { auth, adminOnly } = require('../middleware/auth');

// GET /api/users - list all (admin)
router.get('/', auth, adminOnly, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT id, fname, lname, email, dob, city, mobile, role, status, created_at
       FROM users ORDER BY id`
        );
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// PATCH /api/users/:id/toggle-status - activate/deactivate (admin)
router.patch('/:id/toggle-status', auth, adminOnly, async (req, res) => {
    try {
        const result = await pool.query(
            'UPDATE users SET status = CASE WHEN status=1 THEN 0 ELSE 1 END WHERE id=$1 RETURNING id, status',
            [req.params.id]
        );
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// DELETE /api/users/:id - delete user (admin)
router.delete('/:id', auth, adminOnly, async (req, res) => {
    try {
        await pool.query('DELETE FROM users WHERE id = $1', [req.params.id]);
        res.json({ message: 'User deleted successfully' });
    } catch (err) {
        console.error('Delete user error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
