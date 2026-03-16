const express = require('express');
const router = express.Router();
const pool = require('../db/db');
const { auth, adminOnly } = require('../middleware/auth');

// GET /api/dashboard/stats - admin stats
router.get('/stats', auth, adminOnly, async (req, res) => {
    try {
        const [users, bookings, providers, services, pendingBookings, confirmedBookings, revenue] = await Promise.all([
            pool.query('SELECT COUNT(*) FROM users WHERE role=1 AND status=1'),
            pool.query('SELECT COUNT(*) FROM bookinglist'),
            pool.query('SELECT COUNT(*) FROM provider WHERE is_active=1'),
            pool.query('SELECT COUNT(*) FROM services WHERE is_active=1'),
            pool.query("SELECT COUNT(*) FROM bookinglist WHERE status=0"),
            pool.query("SELECT COUNT(*) FROM bookinglist WHERE status=1"),
            pool.query('SELECT COALESCE(SUM(total_amount), 0) as total FROM bookinglist WHERE status=1')
        ]);
        res.json({
            totalUsers: parseInt(users.rows[0].count),
            totalBookings: parseInt(bookings.rows[0].count),
            totalProviders: parseInt(providers.rows[0].count),
            totalServices: parseInt(services.rows[0].count),
            pendingBookings: parseInt(pendingBookings.rows[0].count),
            confirmedBookings: parseInt(confirmedBookings.rows[0].count),
            totalRevenue: parseFloat(revenue.rows[0].total)
        });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// GET /api/dashboard/monthly-revenue - monthly revenue data
router.get('/monthly-revenue', auth, adminOnly, async (req, res) => {
    try {
        const query = `
            SELECT 
                DATE_TRUNC('month', created_at) as month,
                COUNT(*) as bookings,
                COALESCE(SUM(total_amount), 0) as revenue
            FROM bookinglist 
            WHERE created_at >= NOW() - INTERVAL '6 months'
            GROUP BY DATE_TRUNC('month', created_at)
            ORDER BY month ASC
        `;
        const result = await pool.query(query);
        
        const monthlyData = result.rows.map(row => ({
            month: new Date(row.month).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
            bookings: parseInt(row.bookings),
            revenue: parseFloat(row.revenue)
        }));
        
        res.json(monthlyData);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// GET /api/dashboard/service-distribution - service booking distribution
router.get('/service-distribution', auth, adminOnly, async (req, res) => {
    try {
        const query = `
            SELECT 
                s.service_name,
                COUNT(b.id) as booking_count,
                ROUND(COUNT(b.id) * 100.0 / (SELECT COUNT(*) FROM bookinglist), 2) as percentage
            FROM services s
            LEFT JOIN bookinglist b ON s.id = b.service_id
            WHERE s.is_active = 1
            GROUP BY s.id, s.service_name
            ORDER BY booking_count DESC
        `;
        const result = await pool.query(query);
        
        const serviceData = result.rows.map(row => ({
            name: row.service_name,
            count: parseInt(row.booking_count),
            percentage: parseFloat(row.percentage)
        }));
        
        res.json(serviceData);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// GET /api/dashboard/provider-performance - provider performance metrics
router.get('/provider-performance', auth, adminOnly, async (req, res) => {
    try {
        const query = `
            SELECT 
                p.name,
                p.id,
                COUNT(b.id) as total_bookings,
                COALESCE(SUM(b.total_amount), 0) as total_revenue,
                AVG(b.total_amount) as avg_booking_value
            FROM provider p
            LEFT JOIN bookinglist b ON p.id = b.provider_id
            WHERE p.is_active = 1
            GROUP BY p.id, p.name
            ORDER BY total_revenue DESC
            LIMIT 10
        `;
        const result = await pool.query(query);
        
        const providerData = result.rows.map(row => ({
            name: row.name,
            id: row.id,
            bookings: parseInt(row.total_bookings),
            revenue: parseFloat(row.total_revenue),
            avgValue: parseFloat(row.avg_booking_value) || 0
        }));
        
        res.json(providerData);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// GET /api/dashboard/booking-trends - daily booking trends for last 30 days
router.get('/booking-trends', auth, adminOnly, async (req, res) => {
    try {
        const query = `
            SELECT 
                DATE(created_at) as date,
                COUNT(*) as bookings,
                COALESCE(SUM(total_amount), 0) as revenue
            FROM bookinglist 
            WHERE created_at >= NOW() - INTERVAL '30 days'
            GROUP BY DATE(created_at)
            ORDER BY date ASC
        `;
        const result = await pool.query(query);
        
        const trendData = result.rows.map(row => ({
            date: new Date(row.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
            bookings: parseInt(row.bookings),
            revenue: parseFloat(row.revenue)
        }));
        
        res.json(trendData);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// GET /api/dashboard/recent-bookings - recent bookings with details
router.get('/recent-bookings', auth, adminOnly, async (req, res) => {
    try {
        const query = `
            SELECT 
                b.id,
                b.created_at,
                b.total_amount,
                b.status,
                u.fname || ' ' || u.lname as user_name,
                s.service_name,
                v.name as vehicle_name,
                p.name as provider_name
            FROM bookinglist b
            JOIN users u ON b.user_id = u.id
            JOIN services s ON b.service_id = s.id
            JOIN vehicle_list v ON b.vehicle_type_id = v.id
            LEFT JOIN provider p ON b.provider_id = p.id
            ORDER BY b.created_at DESC
            LIMIT 10
        `;
        const result = await pool.query(query);
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
