const express = require('express');
const router = express.Router();
const pool = require('../db/db');
const { auth, adminOnly } = require('../middleware/auth');

// POST /api/feedback - submit (authenticated user)
router.post('/', auth, async (req, res) => {
    try {
        const { subject, message, provider_id, rating } = req.body;
        if (!message)
            return res.status(400).json({ message: 'Message is required' });
            
        await pool.query(
            'INSERT INTO feedback (user_id, message, subject, provider_id, rating) VALUES ($1,$2,$3,$4,$5)',
            [req.user.id, message, subject || 'Service Feedback', provider_id, rating]
        );
        res.status(201).json({ message: 'Thank you for your feedback!' });
    } catch (err) {
        console.error('Submit feedback error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

// GET /api/feedback/provider - list for specific provider
router.get('/provider', auth, async (req, res) => {
    try {
        if (!req.user || !req.user.email) {
            return res.status(401).json({ message: 'User context missing' });
        }

        // Find provider id from email
        const prov = await pool.query('SELECT id, name FROM provider WHERE email = $1', [req.user.email]);
        if (prov.rows.length === 0) {
            console.error(`Feedback Error: email ${req.user.email} not found in provider table`);
            return res.status(403).json({ message: `Provider not found for email: ${req.user.email}` });
        }
        
        const providerId = prov.rows[0].id;
        const result = await pool.query(`
            SELECT f.id, 
                   COALESCE(u.fname, '') || ' ' || COALESCE(u.lname, '') as user_name,
                   f.subject, f.message, f.rating, f.created_at
            FROM feedback f
            LEFT JOIN users u ON f.user_id = u.id
            WHERE f.provider_id = $1
            ORDER BY f.created_at DESC
        `, [providerId]);
        
        res.json(result.rows);
    } catch (err) {
        console.error('Provider feedback fetch error:', err);
        res.status(500).json({ message: 'Internal Server Error', error: err.message });
    }
});

// GET /api/feedback - list all (admin)
router.get('/', auth, adminOnly, async (req, res) => {
    try {
        const result = await pool.query(`
      SELECT f.id, 
             COALESCE(u.fname, '') || ' ' || COALESCE(u.lname, '') as user_name, 
             u.email as user_email,
             p.name as provider_name, f.subject, f.message, f.rating, f.created_at
      FROM feedback f
      LEFT JOIN users u ON f.user_id = u.id
      LEFT JOIN provider p ON f.provider_id = p.id
      ORDER BY f.created_at DESC
    `);
        res.json(result.rows);
    } catch (err) {
        console.error('Admin feedback fetch error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
