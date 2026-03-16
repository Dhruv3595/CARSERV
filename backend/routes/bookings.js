const express = require('express');
const router = express.Router();
const pool = require('../db/db');
const { auth, adminOnly, adminOrProvider } = require('../middleware/auth');
const { sendBookingStatus } = require('../services/emailService');

// POST /api/bookings - create booking (user)
router.post('/', auth, async (req, res) => {
    try {
        const { serviceId, providerId, vehicleTypeId, schedule, totalAmount } = req.body;
        const userId = req.user.id;
        const result = await pool.query(
            `INSERT INTO bookinglist (user_id, service_id, provider_id, vehicle_type_id, schedule, total_amount, status)
       VALUES ($1,$2,$3,$4,$5,$6,0) RETURNING *`,
            [userId, serviceId, providerId, vehicleTypeId, schedule, totalAmount]
        );
        res.status(201).json({ message: 'Booking created successfully', booking: result.rows[0] });
    } catch (err) {
        console.error('Create booking error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

// GET /api/bookings/my - user's own bookings
router.get('/my', auth, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT b.id, b.provider_id, p.name as provider_name, b.schedule, v.name as vehicle_name,
              s.service_name, b.total_amount, b.status, b.created_at
       FROM bookinglist b
       JOIN services s ON b.service_id = s.id
       JOIN vehicle_list v ON b.vehicle_type_id = v.id
       JOIN provider p ON b.provider_id = p.id
       WHERE b.user_id = $1
       ORDER BY b.created_at DESC`,
            [req.user.id]
        );
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// GET /api/bookings - all bookings  (admin) or provider's bookings (provider)
router.get('/', auth, adminOrProvider, async (req, res) => {
    try {
        let query, params = [];
        if (req.user.role === 2) {
            // Admin sees all
            query = `SELECT b.id, u.fname||' '||u.lname as user_name, u.email, u.mobile,
                      p.name as provider_name, b.schedule, v.name as vehicle_name,
                      s.service_name, b.total_amount, b.status, b.created_at
               FROM bookinglist b
               JOIN users u ON b.user_id = u.id
               JOIN services s ON b.service_id = s.id
               JOIN vehicle_list v ON b.vehicle_type_id = v.id
               JOIN provider p ON b.provider_id = p.id
               ORDER BY b.created_at DESC`;
        } else {
            // Provider: find their provider record by email
            const prov = await pool.query('SELECT id FROM provider WHERE email=$1', [req.user.email]);
            if (prov.rows.length === 0) return res.json([]);
            query = `SELECT b.id, u.fname||' '||u.lname as user_name, u.email, u.mobile,
                      p.name as provider_name, b.schedule, v.name as vehicle_name,
                      s.service_name, b.total_amount, b.status, b.created_at
               FROM bookinglist b
               JOIN users u ON b.user_id = u.id
               JOIN services s ON b.service_id = s.id
               JOIN vehicle_list v ON b.vehicle_type_id = v.id
               JOIN provider p ON b.provider_id = p.id
               WHERE b.provider_id = $1
               ORDER BY b.created_at DESC`;
            params = [prov.rows[0].id];
        }
        const result = await pool.query(query, params);
        res.json(result.rows);
    } catch (err) {
        console.error('Get bookings error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

// Helper to get full booking details for emails
const getBookingDetailsForEmail = async (bookingId) => {
    const result = await pool.query(
        `SELECT b.id, b.schedule, b.total_amount, 
                u.email as user_email, u.fname || ' ' || u.lname as user_name,
                p.name as provider_name, p.address as provider_address,
                s.service_name, v.name as vehicle_name
         FROM bookinglist b
         JOIN users u ON b.user_id = u.id
         JOIN provider p ON b.provider_id = p.id
         JOIN services s ON b.service_id = s.id
         JOIN vehicle_list v ON b.vehicle_type_id = v.id
         WHERE b.id = $1`,
        [bookingId]
    );
    return result.rows[0];
};

// PATCH /api/bookings/:id/accept
router.patch('/:id/accept', auth, adminOrProvider, async (req, res) => {
    try {
        const result = await pool.query('UPDATE bookinglist SET status=1 WHERE id=$1 RETURNING *', [req.params.id]);
        if (result.rows.length === 0) return res.status(404).json({ message: 'Booking not found' });

        const details = await getBookingDetailsForEmail(req.params.id);
        if (details) {
            await sendBookingStatus(details.user_email, 1, {
                userName: details.user_name,
                providerName: details.provider_name,
                providerAddress: details.provider_address,
                schedule: details.schedule,
                serviceName: details.service_name,
                vehicleName: details.vehicle_name,
                totalAmount: details.total_amount
            }).catch(console.error);
        }
        res.json({ message: 'Booking confirmed', booking: result.rows[0] });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// PATCH /api/bookings/:id/cancel
router.patch('/:id/cancel', auth, adminOrProvider, async (req, res) => {
    try {
        const result = await pool.query('UPDATE bookinglist SET status=2 WHERE id=$1 RETURNING *', [req.params.id]);
        if (result.rows.length === 0) return res.status(404).json({ message: 'Booking not found' });

        const details = await getBookingDetailsForEmail(req.params.id);
        if (details) {
            await sendBookingStatus(details.user_email, 2, {
                userName: details.user_name,
                providerName: details.provider_name,
                schedule: details.schedule
            }).catch(console.error);
        }
        res.json({ message: 'Booking cancelled', booking: result.rows[0] });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
