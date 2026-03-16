const express = require('express');
const router = express.Router();
const pool = require('../db/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { sendOTP, sendNewPassword } = require('../services/emailService');
const { sendOTPSMS, sendPasswordSMS } = require('../services/smsService');
const { auth } = require('../middleware/auth');

// Generate random password
const generatePassword = (length = 8) => {
    const chars = 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
    return Array.from({ length }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
};

// POST /api/auth/register
router.post('/register', async (req, res) => {
    try {
        const { fname, lname, email, password, dob, city, mobile } = req.body;
        if (!fname || !lname || !email || !password || !dob || !city || !mobile)
            return res.status(400).json({ message: 'All fields are required' });

        const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
        if (existing.rows.length > 0)
            return res.status(400).json({ message: 'Email is already registered' });

        const hashedPass = await bcrypt.hash(password, 10);
        const userResult = await pool.query(
            `INSERT INTO users (fname, lname, email, password, dob, city, mobile, role, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 1, 0) RETURNING id`,
            [fname.trim(), lname.trim(), email.toLowerCase().trim(), hashedPass, dob, city.toLowerCase().trim(), mobile]
        );
        const userId = userResult.rows[0].id;

        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const expiresAt = new Date(Date.now() + 15 * 60 * 1000);
        const otpResult = await pool.query(
            `INSERT INTO otp (otp, created_at, expires_at, user_id) VALUES ($1, NOW(), $2, $3) RETURNING id`,
            [otp, expiresAt, userId]
        );

        // Send OTP email (non-blocking — if SMTP not configured, OTP is logged to console)
        sendOTP(email, otp).catch(err => {
            console.warn(`⚠️  Email not sent (SMTP not configured). OTP for ${email}: ${otp}`);
        });

        // Send OTP SMS (non-blocking)
        sendOTPSMS(mobile, otp).catch(err => {
            console.warn(`⚠️  SMS not sent. OTP for ${mobile}: ${otp}`);
        });

        res.status(201).json({
            message: 'Registration successful. OTP sent to your email.',
            userId,
            otpId: otpResult.rows[0].id,
        });
    } catch (err) {
        console.error('Register error:', err);
        res.status(500).json({ message: 'Server error', error: err.message });
    }
});

// POST /api/auth/verify-otp
router.post('/verify-otp', async (req, res) => {
    try {
        const { userId, otpId, otp } = req.body;
        const result = await pool.query(
            `SELECT * FROM otp WHERE id = $1 AND user_id = $2 AND is_active = 0 AND expires_at > NOW()`,
            [otpId, userId]
        );
        if (result.rows.length === 0)
            return res.status(400).json({ message: 'OTP expired or invalid' });

        if (result.rows[0].otp !== otp.toString())
            return res.status(400).json({ message: 'Incorrect OTP' });

        await pool.query('UPDATE users SET status = 1 WHERE id = $1', [userId]);
        await pool.query('DELETE FROM otp WHERE id = $1', [otpId]);

        res.json({ message: 'Email verified successfully. You can now login.' });
    } catch (err) {
        console.error('Verify OTP error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

// POST /api/auth/login (Customers Only)
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const result = await pool.query('SELECT * FROM users WHERE email = $1 AND role = 1 AND status = 1', [email]);

        if (result.rows.length === 0) {
            return res.status(401).json({ message: 'Invalid customer email or password' });
        }

        const user = result.rows[0];
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ message: 'Invalid customer email or password' });

        const name = `${user.fname} ${user.lname}`;
        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role, name },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN }
        );

        res.json({
            token,
            user: { id: user.id, name, email: user.email, role: user.role, city: user.city || 'N/A', mobile: user.mobile || 'N/A' },
        });
    } catch (err) {
        console.error('Customer Login error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

// POST /api/auth/provider-login
router.post('/provider-login', async (req, res) => {
    try {
        const { email, password } = req.body;
        // Fetch provider regardless of active status so we can give a specific pending message
        const result = await pool.query('SELECT * FROM provider WHERE email = $1', [email]);

        if (result.rows.length === 0) {
            return res.status(401).json({ message: 'Invalid provider email or password' });
        }

        const user = result.rows[0];

        if (user.is_active === 0) {
            return res.status(403).json({ message: 'Your account is currently pending Admin approval.' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ message: 'Invalid provider email or password' });

        const token = jwt.sign(
            { id: user.id, email: user.email, role: 3, name: user.name },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN }
        );

        res.json({
            token,
            user: { id: user.id, name: user.name, email: user.email, role: 3, city: 'N/A', mobile: user.mobile1 || user.phone || 'N/A' },
        });
    } catch (err) {
        console.error('Provider Login error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

// POST /api/auth/admin-login
router.post('/admin-login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const result = await pool.query('SELECT * FROM users WHERE email = $1 AND role = 2 AND status = 1', [email]);

        if (result.rows.length === 0) {
            return res.status(401).json({ message: 'Invalid admin credentials' });
        }

        const user = result.rows[0];
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ message: 'Invalid admin credentials' });

        const name = `${user.fname} ${user.lname}`;
        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role, name },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN }
        );

        res.json({
            token,
            user: { id: user.id, name, email: user.email, role: user.role, city: user.city || 'N/A', mobile: user.mobile || 'N/A' },
        });
    } catch (err) {
        console.error('Admin Login error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

// POST /api/auth/forgot-password
router.post('/forgot-password', async (req, res) => {
    try {
        const { email, dob } = req.body;
        const result = await pool.query(
            `SELECT * FROM users WHERE email = $1 AND dob = $2 AND status = 1`,
            [email, dob]
        );
        if (result.rows.length === 0)
            return res.status(404).json({ message: 'No account found with this email and date of birth' });

        const newPassword = generatePassword(8);
        const hashed = await bcrypt.hash(newPassword, 10);
        await pool.query('UPDATE users SET password = $1 WHERE id = $2', [hashed, result.rows[0].id]);

        // Send new password email (non-blocking — logged to console if SMTP not configured)
        sendNewPassword(email, newPassword).catch(err => {
            console.warn(`⚠️  Email not sent (SMTP not configured). New password for ${email}: ${newPassword}`);
        });

        // Send new password SMS (non-blocking)
        sendPasswordSMS(result.rows[0].mobile, newPassword).catch(err => {
            console.warn(`⚠️  SMS not sent. New password for ${result.rows[0].mobile}: ${newPassword}`);
        });

        res.json({ message: 'New password sent to your email' });
    } catch (err) {
        console.error('Forgot password error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

// POST /api/auth/change-password (authenticated)
router.post('/change-password', auth, async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        let user;
        const isProvider = req.user.role === 3;
        const tableName = isProvider ? 'provider' : 'users';

        const result = await pool.query(`SELECT * FROM ${tableName} WHERE id = $1`, [req.user.id]);

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }

        user = result.rows[0];
        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch)
            return res.status(400).json({ message: 'Current password is incorrect' });

        const hashed = await bcrypt.hash(newPassword, 10);
        await pool.query(`UPDATE ${tableName} SET password = $1 WHERE id = $2`, [hashed, req.user.id]);

        res.json({ message: 'Password changed successfully' });
    } catch (err) {
        console.error('Change password error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

// GET /api/auth/me (get current user)
router.get('/me', auth, async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT id, fname, lname, email, role, city, mobile FROM users WHERE id = $1',
            [req.user.id]
        );
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// PUT /api/auth/profile (update user/provider info)
router.put('/profile', auth, async (req, res) => {
    try {
        const isProvider = req.user.role === 3;

        if (isProvider) {
            const { name, phone, address, email } = req.body;
            await pool.query(
                'UPDATE provider SET name = $1, mobile1 = $2, address = $3, email = $4 WHERE id = $5',
                [name.trim(), phone, address.trim(), email.toLowerCase().trim(), req.user.id]
            );
        } else {
            const { fname, lname, city, mobile, email } = req.body;
            await pool.query(
                'UPDATE users SET fname = $1, lname = $2, city = $3, mobile = $4, email = $5 WHERE id = $6',
                [fname.trim(), lname.trim(), city.toLowerCase().trim(), mobile, email.toLowerCase().trim(), req.user.id]
            );
        }

        // Fetch updated data to send back
        const tableName = isProvider ? 'provider' : 'users';
        const result = await pool.query(`SELECT * FROM ${tableName} WHERE id = $1`, [req.user.id]);
        const updatedUser = result.rows[0];

        const name = isProvider ? updatedUser.name : `${updatedUser.fname} ${updatedUser.lname}`;

        res.json({
            message: 'Profile updated successfully',
            user: {
                id: updatedUser.id,
                name,
                email: updatedUser.email,
                role: req.user.role,
                city: updatedUser.city || 'N/A',
                mobile: updatedUser.mobile || updatedUser.phone || 'N/A'
            }
        });
    } catch (err) {
        console.error('Update profile error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
