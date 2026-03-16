const express = require('express');
const router = express.Router();
const pool = require('../db/db');
const bcrypt = require('bcryptjs');
const { auth, adminOnly } = require('../middleware/auth');
const { sendProviderWelcomeEmail } = require('../services/emailService');

// GET /api/providers - public list
router.get('/', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT id, name, address, mobile1, mobile2, email, gst, map, is_active FROM provider WHERE is_active=1 ORDER BY id'
        );
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// GET /api/providers/all - admin
router.get('/all', auth, adminOnly, async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT id, name, address, mobile1, mobile2, email, gst, is_active FROM provider ORDER BY id'
        );
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// POST /api/providers - create (admin)
router.post('/', auth, adminOnly, async (req, res) => {
    try {
        const { name, address, mobile1, mobile2, email, password, gst, isActive } = req.body;
        const existingUser = await pool.query('SELECT id FROM users WHERE email=$1', [email]);
        if (existingUser.rows.length > 0)
            return res.status(400).json({ message: 'Email already registered' });

        const hashedPass = await bcrypt.hash(password, 10);
        const provResult = await pool.query(
            `INSERT INTO provider (name, address, mobile1, mobile2, email, password, gst, map, is_active)
       VALUES ($1,$2,$3,$4,$5,$6,$7,'',$8) RETURNING *`,
            [name, address, mobile1, mobile2 || '', email, hashedPass, gst || '', isActive ?? 1]
        );

        // Also create a user account for the provider
        await pool.query(
            `INSERT INTO users (fname, lname, email, password, dob, city, mobile, role, status)
       VALUES ($1,$1,$2,$3,'2000-01-01',$4,$5,3,1)`,
            [name, email, hashedPass, address, mobile1]
        );

        res.status(201).json(provResult.rows[0]);
    } catch (err) {
        console.error('Create provider error:', err);
        res.status(500).json({ message: 'Server error', error: err.message });
    }
});

// POST /api/providers/register - public self-registration
router.post('/register', async (req, res) => {
    try {
        const { name, address, mobile1, email, password, gst } = req.body;

        if (!name || !address || !mobile1 || !email || !password) {
            return res.status(400).json({ message: 'All required fields must be filled' });
        }

        // Check if email already exists in users or providers table
        const existingUser = await pool.query('SELECT id FROM users WHERE email=$1', [email]);
        const existingProvider = await pool.query('SELECT id FROM provider WHERE email=$1', [email]);

        if (existingUser.rows.length > 0 || existingProvider.rows.length > 0) {
            return res.status(400).json({ message: 'Email already registered' });
        }

        const hashedPass = await bcrypt.hash(password, 10);

        // Insert into provider table (defaults to active=0 for pending approval)
        const provResult = await pool.query(
            `INSERT INTO provider (name, address, mobile1, mobile2, email, password, gst, map, is_active)
       VALUES ($1,$2,$3,'',$4,$5,$6,'',0) RETURNING id`,
            [name, address, mobile1, email, hashedPass, gst || '']
        );

        // Also create a user account for the provider to satisfy FK constraints in other tables if needed
        await pool.query(
            `INSERT INTO users (fname, lname, email, password, dob, city, mobile, role, status)
       VALUES ($1,$1,$2,$3,'2000-01-01',$4,$5,3,0)`,
            [name, email, hashedPass, address, mobile1]
        );

        // Send Welcome Email (Non-blocking)
        sendProviderWelcomeEmail(email, name).catch(err => {
            console.warn(`⚠️  Email not sent (SMTP not configured). Welcome email for ${email} failed.`);
        });

        res.status(201).json({ message: 'Registration successful! Your account is pending Admin approval.' });
    } catch (err) {
        console.error('Provider Registration error:', err);
        res.status(500).json({ message: 'Server error', error: err.message });
    }
});

// PUT /api/providers/:id - update (admin)
router.put('/:id', auth, adminOnly, async (req, res) => {
    try {
        const { name, address, mobile1, mobile2, gst, isActive, password } = req.body;
        let result;
        if (password) {
            const hashed = await bcrypt.hash(password, 10);
            result = await pool.query(
                `UPDATE provider SET name=$1, address=$2, mobile1=$3, mobile2=$4, gst=$5,
         is_active=$6, password=$7 WHERE id=$8 RETURNING *`,
                [name, address, mobile1, mobile2, gst, isActive, hashed, req.params.id]
            );
        } else {
            result = await pool.query(
                `UPDATE provider SET name=$1, address=$2, mobile1=$3, mobile2=$4, gst=$5,
         is_active=$6 WHERE id=$7 RETURNING *`,
                [name, address, mobile1, mobile2, gst, isActive, req.params.id]
            );
        }
        if (result.rows.length === 0) return res.status(404).json({ message: 'Provider not found' });
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// PATCH /api/providers/:id/toggle-status - activate/deactivate (admin)
router.patch('/:id/toggle-status', auth, adminOnly, async (req, res) => {
    try {
        const id = req.params.id;

        // Toggle in provider table
        const result = await pool.query(
            'UPDATE provider SET is_active = CASE WHEN is_active=1 THEN 0 ELSE 1 END WHERE id=$1 RETURNING id, is_active, email',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Provider not found' });
        }

        // Also toggle in users table to keep it in sync (using email mapping)
        await pool.query(
            'UPDATE users SET status = CASE WHEN status=1 THEN 0 ELSE 1 END WHERE email=$1 AND role = 3',
            [result.rows[0].email]
        );

        res.json(result.rows[0]);
    } catch (err) {
        console.error('Toggle Provider status error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

// DELETE /api/providers/:id
router.delete('/:id', auth, adminOnly, async (req, res) => {
    try {
        await pool.query('DELETE FROM provider WHERE id=$1', [req.params.id]);
        res.json({ message: 'Provider deleted' });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
