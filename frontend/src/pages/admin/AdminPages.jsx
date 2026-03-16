import { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axiosInstance';
import {
    FaUsers, FaCalendar, FaCar, FaTools, FaSignOutAlt, FaHome,
    FaStore, FaComments, FaTachometerAlt, FaCog, FaWrench,
    FaChartLine, FaBell, FaSearch, FaPlus, FaEdit, FaTrash,
    FaCheck, FaTimes, FaEye, FaFilter, FaDownload, FaSync,
    FaChartBar, FaChartPie, FaUserClock, FaMoneyBillWave,
    FaEnvelope, FaPhone, FaArrowUp, FaCarSide, FaWallet,
    FaSun, FaMoon, FaBars
} from 'react-icons/fa';
import toast from 'react-hot-toast';
import { useTheme } from '../../context/ThemeContext';

const AdminLayout = ({ children, title }) => {
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const navigate = useNavigate();
    const location = useLocation();
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [notifications, setNotifications] = useState(3);
    const [showNotifications, setShowNotifications] = useState(false);

    const getInitials = (name) => {
        if (!name) return 'AD';
        const parts = name.trim().split(/\s+/);
        if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
        return name.slice(0, 2).toUpperCase();
    };

    const links = [
        { to: '/admin', icon: <FaTachometerAlt />, label: 'Dashboard' },
        { to: '/admin/bookings', icon: <FaCalendar />, label: 'Bookings' },
        { to: '/admin/services', icon: <FaTools />, label: 'Services' },
        { to: '/admin/users', icon: <FaUsers />, label: 'Users' },
        { to: '/admin/providers', icon: <FaStore />, label: 'Providers' },
        { to: '/admin/vehicles', icon: <FaCar />, label: 'Vehicles' },
        { to: '/admin/feedback', icon: <FaComments />, label: 'Feedback' },
    ];

    const isActive = (path) => location.pathname === path;

    return (
        <div className="admin-layout-modern">
            {/* Sidebar Overlay (Mobile) */}
            {sidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)}></div>}

            {/* Sidebar */}
            <aside className={`admin-sidebar-modern ${sidebarOpen ? 'open' : 'closed'}`}>
                <div className="sidebar-brand-admin">
                    <div className="brand-avatar-admin">
                        {getInitials(user?.name || 'Admin')}
                    </div>
                    <div className="brand-text">
                        <span className="brand-title">{user?.name || 'Admin'}</span>
                        <span className="brand-subtitle">Administrator</span>
                    </div>
                </div>

                <nav className="admin-nav-modern">
                    {links.map(l => (
                        <Link
                            key={l.to}
                            to={l.to}
                            className={`nav-item-admin ${isActive(l.to) ? 'active' : ''}`}
                            onClick={() => window.innerWidth < 992 && setSidebarOpen(false)}
                        >
                            <span className="nav-icon-admin">{l.icon}</span>
                            <span className="nav-label-admin">{l.label}</span>
                            {l.to === '/admin/bookings' && notifications > 0 && (
                                <span className="nav-badge-admin">{notifications}</span>
                            )}
                        </Link>
                    ))}
                </nav>

                <div className="admin-footer-modern">
                    <div className="user-card-admin">
                        <div className="user-avatar-admin">
                            {user?.name?.charAt(0)?.toUpperCase() || 'A'}
                        </div>
                        <div className="user-info-admin">
                            <span className="user-name-admin">{user?.name || 'Admin'}</span>
                            <span className="user-role-admin">Admin Account</span>
                        </div>
                        <button
                            className="logout-btn-admin"
                            onClick={() => { logout(); navigate('/'); }}
                            title="Logout"
                        >
                            <FaSignOutAlt />
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className={`admin-main-modern ${sidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
                {/* Header */}
                <header className="admin-header-modern">
                    <div className="header-left">
                        <button className="sidebar-toggle-btn" onClick={() => setSidebarOpen(!sidebarOpen)}>
                            <FaBars />
                        </button>
                        <div className="header-search">
                            <FaSearch />
                            <input type="text" placeholder="Search anything..." />
                        </div>
                    </div>
                    <div className="header-right">
                        <button
                            className="header-btn theme-toggle-btn-admin"
                            onClick={toggleTheme}
                            title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
                        >
                            {theme === 'light' ? <FaMoon /> : <FaSun />}
                        </button>
                        <div className="notification-dropdown">
                            <button
                                className="header-btn"
                                onClick={() => setShowNotifications(!showNotifications)}
                                title={notifications > 0 ? `${notifications} notifications` : 'No notifications'}
                            >
                                <FaBell />
                                {notifications > 0 && <span className="notification-badge-red">{notifications}</span>}
                            </button>
                            {showNotifications && (
                                <div className="notification-panel-premium">
                                    <div className="notification-header-premium">
                                        <h4>Notifications</h4>
                                    </div>
                                    <div className="notification-list-premium">
                                        <div className="notification-item-premium">
                                            <div className="notification-icon-premium"><FaStore /></div>
                                            <div className="notification-content-premium">
                                                <p>Provider registration pending</p>
                                                <span className="notification-time-premium">15 min ago</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="notif-footer">
                                        <Link to="/admin/bookings" onClick={() => setShowNotifications(false)}>View All Bookings</Link>
                                    </div>
                                </div>
                            )}
                        </div>
                        <div className="header-user">
                            <FaUsers /> Administrator
                        </div>
                    </div>
                </header>

                <div className="admin-content-modern">
                    {children}
                </div>
            </main>
        </div>
    );
};

export const AdminDashboard = () => {
    const [stats, setStats] = useState(null);
    const [recentBookings, setRecentBookings] = useState([]);
    const [monthlyRevenue, setMonthlyRevenue] = useState([]);
    const [serviceDistribution, setServiceDistribution] = useState([]);
    const [providerPerformance, setProviderPerformance] = useState([]);
    const [bookingTrends, setBookingTrends] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedTimeRange, setSelectedTimeRange] = useState('6months');
    const [refreshInterval, setRefreshInterval] = useState(null);

    const fetchDashboardData = async () => {
        try {
            const [
                statsRes,
                bookingsRes,
                revenueRes,
                servicesRes,
                providersRes,
                trendsRes
            ] = await Promise.all([
                api.get('/dashboard/stats'),
                api.get('/dashboard/recent-bookings').catch(() => ({ data: [] })),
                api.get('/dashboard/monthly-revenue'),
                api.get('/dashboard/service-distribution'),
                api.get('/dashboard/provider-performance'),
                api.get('/dashboard/booking-trends')
            ]);

            setStats(statsRes.data);
            setRecentBookings(bookingsRes.data.slice(0, 5));
            setMonthlyRevenue(revenueRes.data);
            setServiceDistribution(servicesRes.data);
            setProviderPerformance(providersRes.data);
            setBookingTrends(trendsRes.data);
        } catch (err) {
            toast.error('Failed to load dashboard data');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboardData();

        // Set up auto-refresh every 30 seconds
        const interval = setInterval(fetchDashboardData, 30000);
        setRefreshInterval(interval);

        return () => {
            if (interval) clearInterval(interval);
        };
    }, []);

    const statCards = stats ? [
        { icon: '👥', label: 'Total Users', value: stats.totalUsers || 0, color: 'blue', trend: '+12%' },
        { icon: '📅', label: 'Total Bookings', value: stats.totalBookings || 0, color: 'purple', trend: '+8%' },
        { icon: '🏪', label: 'Providers', value: stats.totalProviders || 0, color: 'green', trend: '+5%' },
        { icon: '🔧', label: 'Services', value: stats.totalServices || 0, color: 'orange', trend: '+3%' },
        { icon: '⏰', label: 'Pending', value: stats.pendingBookings || 0, color: 'red', trend: 'New' },
        { icon: <FaMoneyBillWave />, label: 'Revenue', value: `₹${(stats.totalRevenue || 0).toLocaleString()}`, color: 'teal', trend: '+15%' },
    ] : [];

    const getColorClass = (color) => ({
        blue: 'stat-blue', purple: 'stat-purple', green: 'stat-green',
        orange: 'stat-orange', red: 'stat-red', teal: 'stat-teal'
    }[color] || 'stat-blue');

    const handleRefresh = () => {
        setLoading(true);
        fetchDashboardData();
        toast.success('Dashboard data refreshed');
    };

    if (loading) return (
        <AdminLayout title="Dashboard">
            <div className="dashboard-loading">
                <div className="loading-spinner"></div>
                <p>Loading dashboard...</p>
            </div>
        </AdminLayout>
    );

    return (
        <AdminLayout title="Dashboard">
            <div className="dashboard-modern">
                {/* Header with Refresh */}
                <div className="dashboard-header">
                    <div className="header-info">
                        <h2>Analytics Overview</h2>
                        <p>Real-time business insights and performance metrics</p>
                    </div>
                    <div className="header-controls">
                        <button className="refresh-btn" onClick={handleRefresh}>
                            <FaSync /> Refresh
                        </button>
                        <div className="auto-refresh-indicator">
                            <span>Auto-refresh: ON</span>
                        </div>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="stats-grid-modern">
                    {statCards.map((card, i) => (
                        <div className={`stat-card-modern ${getColorClass(card.color)}`} key={i}>
                            <div className="stat-card-header">
                                <div className="stat-icon-wrapper">{card.icon}</div>
                                <span className="stat-trend">{card.trend}</span>
                            </div>
                            <div className="stat-card-body">
                                <h3 className="stat-value">{card.value.toLocaleString()}</h3>
                                <p className="stat-label">{card.label}</p>
                            </div>
                            <div className="stat-card-footer">
                                <div className="stat-progress">
                                    <div className="stat-progress-bar" style={{ width: `${Math.min((parseInt(card.value) / 100) * 100, 100)}%` }}></div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Advanced Charts Section */}
                <div className="dashboard-charts-advanced">
                    {/* Monthly Revenue Chart */}
                    <div className="chart-card-large">
                        <div className="card-header">
                            <h3>📈 Monthly Revenue & Bookings</h3>
                            <select
                                className="chart-filter"
                                value={selectedTimeRange}
                                onChange={(e) => setSelectedTimeRange(e.target.value)}
                            >
                                <option value="6months">Last 6 months</option>
                                <option value="1year">Last year</option>
                                <option value="all">All time</option>
                            </select>
                        </div>
                        <div className="chart-body">
                            <div className="chart-container-large">
                                <div className="chart-bars-combined">
                                    {monthlyRevenue.map((data, i) => (
                                        <div key={i} className="chart-bar-wrapper-combined">
                                            <div className="chart-bar-revenue" style={{ height: `${Math.max((data.revenue / Math.max(...monthlyRevenue.map(d => d.revenue))) * 100, 5)}%` }}>
                                                <span className="chart-value">₹{(data.revenue / 1000).toFixed(0)}k</span>
                                            </div>
                                            <div className="chart-bar-bookings" style={{ height: `${Math.max((data.bookings / Math.max(...monthlyRevenue.map(d => d.bookings))) * 100, 5)}%` }}>
                                                <span className="chart-value">{data.bookings}</span>
                                            </div>
                                            <span className="chart-label">{data.month}</span>
                                        </div>
                                    ))}
                                </div>
                                <div className="chart-legend">
                                    <div className="legend-item">
                                        <div className="legend-color revenue"></div>
                                        <span>Revenue (₹k)</span>
                                    </div>
                                    <div className="legend-item">
                                        <div className="legend-color bookings"></div>
                                        <span>Bookings</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Service Distribution & Provider Performance */}
                    <div className="charts-row">
                        {/* Service Distribution */}
                        <div className="chart-card">
                            <div className="card-header">
                                <h3>🥧 Service Distribution</h3>
                                <button className="chart-action-btn" onClick={() => toast.info('Service analytics coming soon!')}>
                                    👁️
                                </button>
                            </div>
                            <div className="chart-body">
                                <div className="service-chart">
                                    {serviceDistribution.slice(0, 5).map((service, i) => (
                                        <div key={i} className="service-item">
                                            <div className="service-info">
                                                <span className="service-name">{service.name}</span>
                                                <span className="service-stats">{service.count} bookings ({service.percentage}%)</span>
                                            </div>
                                            <div className="service-bar">
                                                <div
                                                    className="service-progress"
                                                    style={{
                                                        width: `${service.percentage}%`,
                                                        background: `hsl(${i * 72}, 70%, 50%)`
                                                    }}
                                                ></div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Top Providers */}
                        <div className="chart-card">
                            <div className="card-header">
                                <h3>🏆 Top Providers</h3>
                                <button className="chart-action-btn" onClick={() => toast.info('Detailed provider analytics coming soon!')}>
                                    👁️
                                </button>
                            </div>
                            <div className="chart-body">
                                <div className="provider-rankings">
                                    {providerPerformance.slice(0, 5).map((provider, i) => (
                                        <div key={i} className="provider-ranking-item">
                                            <div className="provider-rank">{i + 1}</div>
                                            <div className="provider-details">
                                                <div className="provider-name">{provider.name}</div>
                                                <div className="provider-stats">
                                                    {provider.bookings} bookings • ₹{(provider.revenue / 1000).toFixed(1)}k
                                                </div>
                                            </div>
                                            <div className="provider-revenue">
                                                ₹{(provider.avgValue || 0).toFixed(0)} avg
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Booking Trends */}
                    <div className="chart-card-full">
                        <div className="card-header">
                            <h3><FaChartBar /> 30-Day Booking Trends</h3>
                            <div className="chart-summary">
                                <span className="summary-item">
                                    Total: {bookingTrends.reduce((sum, day) => sum + day.bookings, 0)} bookings
                                </span>
                                <span className="summary-item">
                                    Revenue: ₹{(bookingTrends.reduce((sum, day) => sum + day.revenue, 0) / 1000).toFixed(1)}k
                                </span>
                            </div>
                        </div>
                        <div className="chart-body">
                            <div className="trends-chart">
                                <div className="trends-grid">
                                    {bookingTrends.slice(-14).map((trend, i) => (
                                        <div key={i} className="trend-day">
                                            <div className="trend-bookings" style={{ height: `${Math.max((trend.bookings / Math.max(...bookingTrends.map(d => d.bookings))) * 100, 3)}%` }}>
                                                <span className="trend-value">{trend.bookings}</span>
                                            </div>
                                            <span className="trend-label">{trend.date.split(' ')[1]}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Dashboard Content */}
                <div className="dashboard-content">
                    {/* Recent Bookings */}
                    <div className="dashboard-card">
                        <div className="card-header">
                            <h3><FaCalendar /> Recent Bookings</h3>
                            <Link to="/admin/bookings" className="view-all-link">View All →</Link>
                        </div>
                        <div className="card-body">
                            {recentBookings.length === 0 ? (
                                <div className="empty-state">
                                    <FaCalendar className="empty-icon" />
                                    <p>No recent bookings</p>
                                </div>
                            ) : (
                                <div className="recent-bookings-list">
                                    {recentBookings.map(booking => (
                                        <div className="booking-item" key={booking.id}>
                                            <div className="booking-info">
                                                <div className="booking-avatar">{booking.user_name?.charAt(0)}</div>
                                                <div className="booking-details">
                                                    <h4>{booking.user_name}</h4>
                                                    <p>{booking.service_name} • {booking.vehicle_name}</p>
                                                    {booking.provider_name && <small>Provider: {booking.provider_name}</small>}
                                                </div>
                                            </div>
                                            <div className="booking-meta">
                                                <span className={`status-pill status-${booking.status}`}>
                                                    {booking.status === 0 ? 'Pending' : booking.status === 1 ? 'Confirmed' : 'Cancelled'}
                                                </span>
                                                <span className="booking-amount">₹{booking.total_amount}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="dashboard-card">
                        <div className="card-header">
                            <h3><FaTools /> Quick Actions</h3>
                        </div>
                        <div className="card-body">
                            <div className="quick-actions-grid">
                                <Link to="/admin/bookings" className="quick-action-btn">
                                    <FaCalendar className="action-icon" />
                                    <span>Manage Bookings</span>
                                </Link>
                                <Link to="/admin/services" className="quick-action-btn">
                                    <FaWrench className="action-icon" />
                                    <span>Add Service</span>
                                </Link>
                                <Link to="/admin/providers" className="quick-action-btn">
                                    <FaStore className="action-icon" />
                                    <span>Add Provider</span>
                                </Link>
                                <Link to="/admin/vehicles" className="quick-action-btn">
                                    <FaCar className="action-icon" />
                                    <span>Add Vehicle</span>
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
};

export const AdminBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [filteredBookings, setFilteredBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');

    const load = async () => {
        try {
            const res = await api.get('/bookings');
            setBookings(res.data);
            setFilteredBookings(res.data);
        } catch (err) {
            toast.error('Failed to load bookings');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
    }, []);

    useEffect(() => {
        let filtered = bookings;
        if (filter !== 'all') {
            filtered = filtered.filter(b => b.status === parseInt(filter));
        }
        if (searchTerm) {
            filtered = filtered.filter(b =>
                b.user_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                b.provider_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                b.service_name?.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }
        setFilteredBookings(filtered);
    }, [filter, searchTerm, bookings]);

    const handleStatus = async (id, action) => {
        try {
            await api.patch(`/bookings/${id}/${action}`);
            toast.success(`Booking ${action === 'accept' ? 'confirmed' : 'cancelled'} successfully`);
            load();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Error updating booking');
        }
    };

    const statusConfig = {
        0: { label: 'Pending', class: 'status-pending', icon: <FaCalendar /> },
        1: { label: 'Confirmed', class: 'status-confirmed', icon: <FaCheck /> },
        2: { label: 'Cancelled', class: 'status-cancelled', icon: <FaTimes /> }
    };

    const stats = [
        { label: 'Total', value: bookings.length, filter: 'all' },
        { label: 'Pending', value: bookings.filter(b => b.status === 0).length, filter: '0' },
        { label: 'Confirmed', value: bookings.filter(b => b.status === 1).length, filter: '1' },
        { label: 'Cancelled', value: bookings.filter(b => b.status === 2).length, filter: '2' },
    ];

    return (
        <AdminLayout title="Manage Bookings">
            <div className="bookings-page-modern">
                {/* Stats Cards */}
                <div className="booking-stats">
                    {stats.map((stat, i) => (
                        <button
                            key={i}
                            className={`stat-card-clickable ${filter === stat.filter ? 'active' : ''}`}
                            onClick={() => setFilter(stat.filter)}
                        >
                            <span className="stat-number">{stat.value}</span>
                            <span className="stat-label">{stat.label}</span>
                        </button>
                    ))}
                </div>

                {/* Toolbar */}
                <div className="toolbar-modern">
                    <div className="toolbar-search">
                        <FaSearch />
                        <input
                            type="text"
                            placeholder="Search bookings..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div className="toolbar-actions">
                        <button className="btn-toolbar" onClick={load}><FaSync /> Refresh</button>
                        <button className="btn-toolbar"><FaDownload /> Export</button>
                    </div>
                </div>

                {/* Bookings Table */}
                {loading ? (
                    <div className="loading-container">
                        <div className="loading-spinner"></div>
                        <p>Loading bookings...</p>
                    </div>
                ) : (
                    <div className="table-responsive">
                    <div className="table-responsive">
                    <div className="table-container-modern">
                        <table className="data-table-modern">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Customer</th>
                                    <th>Provider</th>
                                    <th>Service</th>
                                    <th>Vehicle</th>
                                    <th>Schedule</th>
                                    <th>Amount</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredBookings.length === 0 ? (
                                    <tr>
                                        <td colSpan="9" className="empty-cell">
                                            <div className="empty-state-table">
                                                <FaCalendar className="empty-icon-large" />
                                                <p>No bookings found</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    filteredBookings.map(b => (
                                        <tr key={b.id} className={`row-status-${b.status}`}>
                                            <td className="cell-id">#{b.id}</td>
                                            <td>
                                                <div className="cell-user">
                                                    <div className="user-avatar-sm">{b.user_name?.charAt(0)}</div>
                                                    <div className="user-details">
                                                        <span className="user-name">{b.user_name}</span>
                                                        <span className="user-email">{b.email}</span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>{b.provider_name}</td>
                                            <td><span className="service-tag">{b.service_name}</span></td>
                                            <td>{b.vehicle_name}</td>
                                            <td>{new Date(b.schedule).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</td>
                                            <td className="cell-amount">₹{b.total_amount}</td>
                                            <td>
                                                <span className={`status-badge-modern ${statusConfig[b.status].class}`}>
                                                    {statusConfig[b.status].icon} {statusConfig[b.status].label}
                                                </span>
                                            </td>
                                            <td>
                                                <div className="action-buttons">
                                                    {b.status === 0 && (
                                                        <>
                                                            <button
                                                                className="btn-action btn-accept"
                                                                onClick={() => handleStatus(b.id, 'accept')}
                                                                title="Confirm Booking"
                                                            >
                                                                <FaCheck />
                                                            </button>
                                                            <button
                                                                className="btn-action btn-reject"
                                                                onClick={() => handleStatus(b.id, 'cancel')}
                                                                title="Cancel Booking"
                                                            >
                                                                <FaTimes />
                                                            </button>
                                                        </>
                                                    )}
                                                    <button className="btn-action btn-view" title="View Details">
                                                        <FaEye />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
};

export const AdminServices = () => {
    const [services, setServices] = useState([]);
    const [form, setForm] = useState({ serviceName: '', description: '', isActive: 1 });
    const [editing, setEditing] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [loading, setLoading] = useState(true);

    const load = async () => {
        try {
            const res = await api.get('/services/admin/all');
            setServices(res.data);
        } catch (err) {
            toast.error('Failed to load services');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { load(); }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editing) {
                await api.put(`/services/admin/${editing}`, form);
                toast.success('Service updated successfully');
            } else {
                await api.post('/services/admin', form);
                toast.success('Service created successfully');
            }
            setForm({ serviceName: '', description: '', isActive: 1 });
            setEditing(null);
            setShowModal(false);
            load();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Error saving service');
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this service?')) return;
        try {
            await api.delete(`/services/admin/${id}`);
            toast.success('Service deleted successfully');
            load();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Error deleting service');
        }
    };

    const openEditModal = (service) => {
        setEditing(service.id);
        setForm({
            serviceName: service.service_name,
            description: service.description,
            isActive: service.is_active
        });
        setShowModal(true);
    };

    const openAddModal = () => {
        setEditing(null);
        setForm({ serviceName: '', description: '', isActive: 1 });
        setShowModal(true);
    };

    return (
        <AdminLayout title="Services Management">
            <div className="services-page-modern">
                {/* Header Actions */}
                <div className="page-actions">
                    <button className="btn-primary-modern" onClick={openAddModal}>
                        <FaPlus /> Add New Service
                    </button>
                </div>

                {/* Services Grid */}
                {loading ? (
                    <div className="loading-container">
                        <div className="loading-spinner"></div>
                        <p>Loading services...</p>
                    </div>
                ) : (
                    <div className="services-grid-modern">
                        {services.length === 0 ? (
                            <div className="empty-state-large">
                                <FaWrench className="empty-icon-xl" />
                                <h3>No services found</h3>
                                <p>Create your first service to get started</p>
                                <button className="btn-primary-modern" onClick={openAddModal}>
                                    <FaPlus /> Add Service
                                </button>
                            </div>
                        ) : (
                            services.map(service => (
                                <div className={`service-card-modern ${service.is_active ? 'active' : 'inactive'}`} key={service.id}>
                                    <div className="service-card-header">
                                        <div className="service-type-badge">
                                            {service.is_global ? '🌐 Global' : '🏪 Provider'}
                                        </div>
                                        <div className="service-actions">
                                            <button className="btn-icon" onClick={() => openEditModal(service)} title="Edit">
                                                <FaEdit />
                                            </button>
                                            <button className="btn-icon btn-danger" onClick={() => handleDelete(service.id)} title="Delete">
                                                <FaTrash />
                                            </button>
                                        </div>
                                    </div>
                                    <div className="service-card-body">
                                        <h3 className="service-name">{service.service_name}</h3>
                                        <p className="service-description">{service.description}</p>
                                        {service.provider_name && (
                                            <div className="service-provider">
                                                <FaStore /> {service.provider_name}
                                            </div>
                                        )}
                                    </div>
                                    <div className="service-card-footer">
                                        <span className={`status-badge-modern ${service.is_active ? 'status-confirmed' : 'status-cancelled'}`}>
                                            {service.is_active ? <><FaCheck /> Active</> : <><FaTimes /> Inactive</>}
                                        </span>
                                        <span className="service-id">ID: #{service.id}</span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}

                {/* Add/Edit Modal */}
                {showModal && (
                    <div className="modal-overlay" onClick={() => setShowModal(false)}>
                        <div className="modal-content-modern" onClick={e => e.stopPropagation()}>
                            <div className="modal-header">
                                <h3>{editing ? 'Edit Service' : 'Add New Service'}</h3>
                                <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
                            </div>
                            <form onSubmit={handleSubmit} className="modal-form">
                                <div className="form-group">
                                    <label>Service Name *</label>
                                    <input
                                        type="text"
                                        placeholder="e.g., Premium Exterior Wash"
                                        value={form.serviceName}
                                        onChange={e => setForm({ ...form, serviceName: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Description *</label>
                                    <textarea
                                        placeholder="Describe the service..."
                                        value={form.description}
                                        onChange={e => setForm({ ...form, description: e.target.value })}
                                        required
                                        rows="3"
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Status</label>
                                    <select value={form.isActive} onChange={e => setForm({ ...form, isActive: parseInt(e.target.value) })}>
                                        <option value={1}>Active</option>
                                        <option value={0}>Inactive</option>
                                    </select>
                                </div>
                                <div className="modal-actions">
                                    <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                                    <button type="submit" className="btn-primary-modern">
                                        {editing ? <><FaEdit /> Update</> : <><FaPlus /> Create</>}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
};

export const AdminVehicles = () => {
    const [vehicles, setVehicles] = useState([]);
    const [form, setForm] = useState({ name: '', status: 1 });
    const [editing, setEditing] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    const load = async () => {
        try {
            const res = await api.get('/vehicles/all');
            setVehicles(res.data);
        } catch (err) {
            toast.error('Failed to load vehicles');
        } finally {
            setLoading(false);
        }
    };
    useEffect(() => { load(); }, []);

    const filteredVehicles = vehicles.filter(vehicle =>
        vehicle.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editing) {
                await api.put(`/vehicles/${editing}`, form);
                toast.success('Vehicle type updated successfully');
            } else {
                await api.post('/vehicles', form);
                toast.success('Vehicle type added successfully');
            }
            setForm({ name: '', status: 1 });
            setEditing(null);
            setShowModal(false);
            load();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Error saving vehicle type');
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this vehicle type?')) return;
        try {
            await api.delete(`/vehicles/${id}`);
            load();
            toast.success('Vehicle type deleted successfully');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Error deleting vehicle type');
        }
    };

    const handleToggleStatus = async (id) => {
        try {
            await api.patch(`/vehicles/${id}/toggle-status`);
            load();
            toast.success('Vehicle status updated successfully');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Error toggling status');
        }
    };

    const openEditModal = (vehicle) => {
        setEditing(vehicle.id);
        setForm({
            name: vehicle.name,
            status: vehicle.status
        });
        setShowModal(true);
    };

    const openAddModal = () => {
        setEditing(null);
        setForm({ name: '', status: 1 });
        setShowModal(true);
    };

    return (
        <AdminLayout title="Vehicle Types">
            <div className="services-page-modern">
                {/* Header Actions */}
                <div className="page-actions">
                    <div className="filters-section">
                        <div className="search-box">
                            🔍
                            <input
                                type="text"
                                placeholder="Search vehicle types..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>
                    <button className="btn-primary-modern" onClick={openAddModal}>
                        <FaPlus /> Add New Vehicle Type
                    </button>
                </div>

                {/* Vehicles Grid */}
                {loading ? (
                    <div className="loading-container">
                        <div className="loading-spinner"></div>
                        <p>Loading vehicle types...</p>
                    </div>
                ) : (
                    <div className="services-grid-modern">
                        {filteredVehicles.length === 0 ? (
                            <div className="empty-state-large">
                                <FaCar className="empty-icon-xl" />
                                <h3>No vehicle types found</h3>
                                <p>Create your first vehicle type to get started</p>
                                <button className="btn-primary-modern" onClick={openAddModal}>
                                    <FaPlus /> Add Vehicle Type
                                </button>
                            </div>
                        ) : (
                            filteredVehicles.map(vehicle => (
                                <div className={`service-card-modern ${vehicle.status ? 'active' : 'inactive'}`} key={vehicle.id}>
                                    <div className="service-card-header">
                                        <div className="service-type-badge">
                                            🚗 Vehicle Type
                                        </div>
                                        <div className="service-actions">
                                            <button className="btn-icon" onClick={() => openEditModal(vehicle)} title="Edit">
                                                <FaEdit />
                                            </button>
                                            <button className="btn-icon btn-danger" onClick={() => handleDelete(vehicle.id)} title="Delete">
                                                <FaTrash />
                                            </button>
                                        </div>
                                    </div>
                                    <div className="service-card-body">
                                        <h3 className="service-name">{vehicle.name}</h3>
                                        <p className="service-description">Vehicle type category for car wash services</p>
                                        <div className="service-provider">
                                            <FaCar /> {vehicle.status ? 'Active' : 'Inactive'}
                                        </div>
                                    </div>
                                    <div className="service-card-footer">
                                        <span className={`status-badge-modern ${vehicle.status ? 'status-confirmed' : 'status-cancelled'}`}>
                                            {vehicle.status ? <><FaCheck /> Active</> : <><FaTimes /> Inactive</>}
                                        </span>
                                        <span className="service-id">ID: #{vehicle.id}</span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}

                {/* Add/Edit Modal */}
                {showModal && (
                    <div className="modal-overlay" onClick={() => setShowModal(false)}>
                        <div className="modal-content-modern" onClick={e => e.stopPropagation()}>
                            <div className="modal-header">
                                <h3>{editing ? 'Edit Vehicle Type' : 'Add New Vehicle Type'}</h3>
                                <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
                            </div>
                            <form onSubmit={handleSubmit} className="modal-form">
                                <div className="form-group">
                                    <label>Vehicle Type Name *</label>
                                    <input
                                        type="text"
                                        placeholder="e.g., Sedan, SUV, Motorcycle"
                                        value={form.name}
                                        onChange={e => setForm({ ...form, name: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Description</label>
                                    <textarea
                                        placeholder="Describe the vehicle type..."
                                        value={form.description || ''}
                                        onChange={e => setForm({ ...form, description: e.target.value })}
                                        rows="3"
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Status</label>
                                    <select value={form.status} onChange={e => setForm({ ...form, status: parseInt(e.target.value) })}>
                                        <option value={1}>Active</option>
                                        <option value={0}>Inactive</option>
                                    </select>
                                </div>
                                <div className="modal-actions">
                                    <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                                    <button type="submit" className="btn-primary-modern">
                                        {editing ? <><FaEdit /> Update</> : <><FaPlus /> Create</>}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
};

export const AdminProviders = () => {
    const [providers, setProviders] = useState([]);
    const [form, setForm] = useState({ name: '', address: '', mobile1: '', mobile2: '', email: '', password: '', gst: '', isActive: 1 });
    const [editing, setEditing] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');

    const load = async () => {
        try {
            const res = await api.get('/providers');
            setProviders(res.data);
        } catch (err) {
            toast.error('Failed to load providers');
        } finally {
            setLoading(false);
        }
    };
    useEffect(() => { load(); }, []);

    const filteredProviders = providers.filter(provider => {
        const matchesSearch = provider.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            provider.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            provider.mobile1.includes(searchTerm) ||
            provider.address.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesFilter = filterStatus === 'all' ||
            (filterStatus === 'active' && provider.is_active) ||
            (filterStatus === 'inactive' && !provider.is_active);
        return matchesSearch && matchesFilter;
    });

    const handleToggleStatus = async (id) => {
        try {
            await api.patch(`/providers/${id}/toggle-status`);
            load();
            toast.success('Provider status updated successfully');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Error toggling status');
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this provider?')) return;
        try {
            await api.delete(`/providers/${id}`);
            load();
            toast.success('Provider deleted successfully');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Error deleting provider');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editing) {
                await api.put(`/providers/${editing}`, form);
                toast.success('Provider updated successfully');
            } else {
                await api.post('/providers', form);
                toast.success('Provider added successfully');
            }
            setForm({ name: '', address: '', mobile1: '', mobile2: '', email: '', password: '', gst: '', isActive: 1 });
            setEditing(null);
            setShowModal(false);
            load();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Error saving provider');
        }
    };

    const openEditModal = (provider) => {
        setEditing(provider.id);
        setForm({
            name: provider.name,
            address: provider.address,
            mobile1: provider.mobile1,
            mobile2: provider.mobile2 || '',
            email: provider.email,
            password: '',
            gst: provider.gst || '',
            isActive: provider.is_active
        });
        setShowModal(true);
    };

    const openAddModal = () => {
        setEditing(null);
        setForm({ name: '', address: '', mobile1: '', mobile2: '', email: '', password: '', gst: '', isActive: 1 });
        setShowModal(true);
    };

    return (
        <AdminLayout title="Service Providers Management">
            <div className="services-page-modern">
                {/* Header Actions */}
                <div className="page-actions">
                    <div className="filters-section">
                        <div className="search-box">
                            🔍
                            <input
                                type="text"
                                placeholder="Search providers..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <select className="filter-select" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
                            <option value="all">All Status</option>
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                        </select>
                    </div>
                    <button className="btn-primary-modern" onClick={openAddModal}>
                        <FaPlus /> Add New Provider
                    </button>
                </div>

                {/* Providers Grid */}
                {loading ? (
                    <div className="loading-container">
                        <div className="loading-spinner"></div>
                        <p>Loading providers...</p>
                    </div>
                ) : (
                    <div className="services-grid-modern">
                        {filteredProviders.length === 0 ? (
                            <div className="empty-state-large">
                                <FaStore className="empty-icon-xl" />
                                <h3>No providers found</h3>
                                <p>Add your first service provider to get started</p>
                                <button className="btn-primary-modern" onClick={openAddModal}>
                                    <FaPlus /> Add Provider
                                </button>
                            </div>
                        ) : (
                            filteredProviders.map(provider => (
                                <div className={`service-card-modern ${provider.is_active ? 'active' : 'inactive'}`} key={provider.id}>
                                    <div className="service-card-header">
                                        <div className="service-type-badge" style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}>
                                            🏪 Service Provider
                                        </div>
                                        <div className="service-actions">
                                            <button className="btn-icon" onClick={() => openEditModal(provider)} title="Edit">
                                                <FaEdit />
                                            </button>
                                            <button className="btn-icon btn-warning" onClick={() => handleToggleStatus(provider.id)} title="Toggle Status">
                                                {provider.is_active ? <FaTimes /> : <FaCheck />}
                                            </button>
                                            <button className="btn-icon btn-danger" onClick={() => handleDelete(provider.id)} title="Delete">
                                                <FaTrash />
                                            </button>
                                        </div>
                                    </div>
                                    <div className="service-card-body">
                                        <h3 className="service-name">{provider.name}</h3>
                                        <div className="service-description">
                                            <div className="contact-info">
                                                <div className="contact-item">
                                                    📍 {provider.address}
                                                </div>
                                                <div className="contact-item">
                                                    � {provider.email}
                                                </div>
                                                <div className="contact-item">
                                                    � {provider.mobile1}
                                                </div>
                                                {provider.mobile2 && (
                                                    <div className="contact-item">
                                                        📞 {provider.mobile2}
                                                    </div>
                                                )}
                                                {provider.gst && (
                                                    <div className="contact-item">
                                                        🧾 GST: {provider.gst}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                        <div className="service-provider">
                                            <div className="provider-avatar" style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}>
                                                🏪
                                            </div>
                                            <div className="provider-details">
                                                <div className="provider-name">{provider.name}</div>
                                                <div className="provider-status">{provider.is_active ? 'Active Business' : 'Inactive Business'}</div>
                                                <div className="provider-type">Car Wash Service</div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="service-card-footer">
                                        <span className={`status-badge-modern ${provider.is_active ? 'status-confirmed' : 'status-cancelled'}`}>
                                            {provider.is_active ? <><FaCheck /> Active</> : <><FaTimes /> Inactive</>}
                                        </span>
                                        <span className="service-id">ID: #{provider.id}</span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}

                {/* Add/Edit Modal */}
                {showModal && (
                    <div className="modal-overlay" onClick={() => setShowModal(false)}>
                        <div className="modal-content-modern" onClick={e => e.stopPropagation()}>
                            <div className="modal-header">
                                <h3>{editing ? 'Edit Service Provider' : 'Add New Service Provider'}</h3>
                                <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
                            </div>
                            <form onSubmit={handleSubmit} className="modal-form">
                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Business Name *</label>
                                        <input
                                            placeholder="Enter business name"
                                            value={form.name}
                                            onChange={e => setForm({ ...form, name: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Email Address *</label>
                                        <input
                                            type="email"
                                            placeholder="business@example.com"
                                            value={form.email}
                                            onChange={e => setForm({ ...form, email: e.target.value })}
                                            required
                                        />
                                    </div>
                                </div>
                                <div className="form-group">
                                    <label>Business Address *</label>
                                    <input
                                        placeholder="Enter complete business address"
                                        value={form.address}
                                        onChange={e => setForm({ ...form, address: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Primary Mobile *</label>
                                        <input
                                            placeholder="Primary contact number"
                                            value={form.mobile1}
                                            onChange={e => setForm({ ...form, mobile1: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Secondary Mobile</label>
                                        <input
                                            placeholder="Alternative contact number"
                                            value={form.mobile2}
                                            onChange={e => setForm({ ...form, mobile2: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Password {!editing && '*'}</label>
                                        <input
                                            type="password"
                                            placeholder={editing ? "New password (optional)" : "Set account password"}
                                            value={form.password}
                                            onChange={e => setForm({ ...form, password: e.target.value })}
                                            required={!editing}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>GST Number</label>
                                        <input
                                            placeholder="Business GST number"
                                            value={form.gst}
                                            onChange={e => setForm({ ...form, gst: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div className="form-group">
                                    <label>Business Status</label>
                                    <select value={form.isActive} onChange={e => setForm({ ...form, isActive: parseInt(e.target.value) })}>
                                        <option value={1}>Active - Accepting Bookings</option>
                                        <option value={0}>Inactive - Not Accepting Bookings</option>
                                    </select>
                                </div>
                                <div className="modal-actions">
                                    <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                                    <button type="submit" className="btn-primary-modern">
                                        {editing ? <><FaEdit /> Update</> : <><FaPlus /> Create</>}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
};

export const AdminUsers = () => {
    const [users, setUsers] = useState([]);
    const [form, setForm] = useState({ fname: '', lname: '', email: '', mobile: '', role: 0, status: 1 });
    const [editing, setEditing] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [roleFilter, setRoleFilter] = useState('all');

    const load = async () => {
        try {
            const res = await api.get('/users');
            setUsers(res.data);
        } catch (err) {
            toast.error('Failed to load users');
        } finally {
            setLoading(false);
        }
    };
    useEffect(() => { load(); }, []);

    const filteredUsers = users.filter(user => {
        const matchesSearch = user.fname.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.lname.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.mobile.includes(searchTerm);
        const matchesRole = roleFilter === 'all' ||
            (roleFilter === 'customer' && user.role === 0) ||
            (roleFilter === 'provider' && user.role === 1) ||
            (roleFilter === 'admin' && user.role === 2);
        return matchesSearch && matchesRole;
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editing) {
                await api.put(`/users/${editing}`, form);
                toast.success('User updated successfully');
            } else {
                await api.post('/users', form);
                toast.success('User created successfully');
            }
            setForm({ fname: '', lname: '', email: '', mobile: '', role: 0, status: 1 });
            setEditing(null);
            setShowModal(false);
            load();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Error saving user');
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this user?')) return;
        try {
            await api.delete(`/users/${id}`);
            load();
            toast.success('User deleted successfully');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Error deleting user');
        }
    };

    const handleToggleStatus = async (id) => {
        try {
            await api.patch(`/users/${id}/toggle-status`);
            load();
            toast.success('User status updated successfully');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Error toggling status');
        }
    };

    const openEditModal = (user) => {
        setEditing(user.id);
        setForm({
            fname: user.fname,
            lname: user.lname,
            email: user.email,
            mobile: user.mobile,
            role: user.role,
            status: user.status
        });
        setShowModal(true);
    };

    const openAddModal = () => {
        setEditing(null);
        setForm({ fname: '', lname: '', email: '', mobile: '', role: 0, status: 1 });
        setShowModal(true);
    };

    const getRoleName = (role) => {
        switch (role) {
            case 0: return 'Customer';
            case 1: return 'Customer'; // Individual providers should be treated as customers in user management
            case 2: return 'Admin';
            default: return 'Unknown';
        }
    };

    const getRoleIcon = (role) => {
        switch (role) {
            case 0: return '👤';
            case 1: return '�'; // Same icon as customer
            case 2: return '👑';
            default: return '❓';
        }
    };

    const getRoleColor = (role) => {
        switch (role) {
            case 0: return '#3b82f6'; // blue
            case 1: return '#3b82f6'; // Same blue as customer
            case 2: return '#8b5cf6'; // purple
            default: return '#6b7280'; // gray
        }
    };

    return (
        <AdminLayout title="Users Management">
            <div className="services-page-modern">
                {/* Header Actions */}
                <div className="page-actions">
                    <div className="filters-section">
                        <div className="search-box">
                            🔍
                            <input
                                type="text"
                                placeholder="Search users..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <select className="filter-select" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
                            <option value="all">All Users</option>
                            <option value="customer">Customers</option>
                            <option value="admin">Admins</option>
                        </select>
                    </div>
                    <button className="btn-primary-modern" onClick={openAddModal}>
                        <FaPlus /> Add New User
                    </button>
                </div>

                {/* Users Grid */}
                {loading ? (
                    <div className="loading-container">
                        <div className="loading-spinner"></div>
                        <p>Loading users...</p>
                    </div>
                ) : (
                    <div className="services-grid-modern">
                        {filteredUsers.length === 0 ? (
                            <div className="empty-state-large">
                                <FaUsers className="empty-icon-xl" />
                                <h3>No users found</h3>
                                <p>Create your first user to get started</p>
                                <button className="btn-primary-modern" onClick={openAddModal}>
                                    <FaPlus /> Add User
                                </button>
                            </div>
                        ) : (
                            filteredUsers.map(user => (
                                <div className={`service-card-modern ${user.status ? 'active' : 'inactive'}`} key={user.id}>
                                    <div className="service-card-header">
                                        <div className="service-type-badge" style={{ background: `linear-gradient(135deg, ${getRoleColor(user.role)}, ${getRoleColor(user.role)}dd)` }}>
                                            {getRoleIcon(user.role)} {getRoleName(user.role)}
                                        </div>
                                        <div className="service-actions">
                                            <button className="btn-icon" onClick={() => openEditModal(user)} title="Edit">
                                                <FaEdit />
                                            </button>
                                            {user.role !== 2 && (
                                                <button className="btn-icon btn-warning" onClick={() => handleToggleStatus(user.id)} title="Toggle Status">
                                                    {user.status ? <FaTimes /> : <FaCheck />}
                                                </button>
                                            )}
                                            <button className="btn-icon btn-danger" onClick={() => handleDelete(user.id)} title="Delete">
                                                <FaTrash />
                                            </button>
                                        </div>
                                    </div>
                                    <div className="service-card-body">
                                        <h3 className="service-name">{user.fname} {user.lname}</h3>
                                        <div className="service-description">
                                            <div className="contact-info">
                                                <div className="contact-item">
                                                    📧 {user.email}
                                                </div>
                                                <div className="contact-item">
                                                    📱 {user.mobile}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="service-provider">
                                            <div className="user-avatar" style={{ background: getRoleColor(user.role) }}>
                                                {user.fname.charAt(0).toUpperCase()}{user.lname.charAt(0).toUpperCase()}
                                            </div>
                                            <div className="user-details">
                                                <div className="user-role">{getRoleName(user.role)}</div>
                                                <div className="user-status">{user.status ? 'Active User' : 'Inactive User'}</div>
                                                <div className="user-type">Individual Account</div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="service-card-footer">
                                        <span className={`status-badge-modern ${user.status ? 'status-confirmed' : 'status-cancelled'}`}>
                                            {user.status ? <><FaCheck /> Active</> : <><FaTimes /> Inactive</>}
                                        </span>
                                        <span className="service-id">ID: #{user.id}</span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}

                {/* Add/Edit Modal */}
                {showModal && (
                    <div className="modal-overlay" onClick={() => setShowModal(false)}>
                        <div className="modal-content-modern" onClick={e => e.stopPropagation()}>
                            <div className="modal-header">
                                <h3>{editing ? 'Edit User' : 'Add New User'}</h3>
                                <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
                            </div>
                            <form onSubmit={handleSubmit} className="modal-form">
                                <div className="form-row">
                                    <div className="form-group">
                                        <label>First Name *</label>
                                        <input
                                            type="text"
                                            placeholder="John"
                                            value={form.fname}
                                            onChange={e => setForm({ ...form, fname: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Last Name *</label>
                                        <input
                                            type="text"
                                            placeholder="Doe"
                                            value={form.lname}
                                            onChange={e => setForm({ ...form, lname: e.target.value })}
                                            required
                                        />
                                    </div>
                                </div>
                                <div className="form-group">
                                    <label>Email Address *</label>
                                    <input
                                        type="email"
                                        placeholder="john.doe@example.com"
                                        value={form.email}
                                        onChange={e => setForm({ ...form, email: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Mobile Number *</label>
                                    <input
                                        type="tel"
                                        placeholder="+1234567890"
                                        value={form.mobile}
                                        onChange={e => setForm({ ...form, mobile: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Role *</label>
                                        <select value={form.role} onChange={e => setForm({ ...form, role: parseInt(e.target.value) })}>
                                            <option value={0}>Customer</option>
                                            <option value={1}>Provider</option>
                                            <option value={2}>Admin</option>
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label>Status</label>
                                        <select value={form.status} onChange={e => setForm({ ...form, status: parseInt(e.target.value) })}>
                                            <option value={1}>Active</option>
                                            <option value={0}>Inactive</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="modal-actions">
                                    <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                                    <button type="submit" className="btn-primary-modern">
                                        {editing ? <><FaEdit /> Update</> : <><FaPlus /> Create</>}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
};

export const AdminFeedback = () => {
    const [feedback, setFeedback] = useState([]);
    useEffect(() => { api.get('/feedback').then(r => setFeedback(r.data)).catch(() => { }); }, []);
    return (
        <AdminLayout title="Feedback">
            <div className="feedback-grid">
                {feedback.map(f => (
                    <div className="feedback-card" key={f.id}>
                        <div className="feedback-header">
                            <div>
                                <strong>{f.user_name}</strong>
                                <span style={{ marginLeft: '10px', color: '#94a3b8' }}>{f.user_email}</span>
                            </div>
                            <div className="feedback-rating">
                                {[...Array(5)].map((_, i) => (
                                    <span key={i} style={{ color: i < f.rating ? '#fbbf24' : '#334155' }}>★</span>
                                ))}
                            </div>
                        </div>
                        <h4>{f.subject}</h4>
                        <p>{f.message}</p>
                        <div className="feedback-footer" style={{ display: 'flex', justifyContent: 'space-between', marginTop: '15px' }}>
                            <span style={{ color: '#ef4444', fontWeight: 'bold' }}>
                                Target: {f.provider_name || 'General Feedback'}
                            </span>
                            <small>{new Date(f.created_at).toLocaleString('en-IN')}</small>
                        </div>
                    </div>
                ))}
            </div>
        </AdminLayout>
    );
};

export default AdminLayout;
