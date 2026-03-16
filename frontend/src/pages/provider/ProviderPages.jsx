import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axiosInstance';
import {
    FaCalendar, FaSignOutAlt, FaHome, FaTachometerAlt, FaTools,
    FaCheck, FaTimes, FaTags, FaWrench, FaMoneyBillWave, FaChartLine,
    FaBell, FaUser, FaClock, FaCar, FaPlus, FaEdit, FaTrash, FaEye,
    FaSearch, FaFilter, FaSync, FaArrowUp, FaArrowDown, FaStar, FaCarSide,
    FaBars, FaSun, FaMoon
} from 'react-icons/fa';
import toast from 'react-hot-toast';
import { useTheme } from '../../context/ThemeContext';
import { ProviderPrices } from './ProviderPrices';

const ProviderLayout = ({ children, title }) => {
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const navigate = useNavigate();
    const location = useLocation();
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [notifications, setNotifications] = useState(0);
    const [notificationList, setNotificationList] = useState([]);
    const [showNotifications, setShowNotifications] = useState(false);

    const fetchNotifications = async () => {
        try {
            const res = await api.get('/bookings');
            const pending = res.data.filter(b => b.status === 0);
            if (pending.length > notifications && notifications !== 0) {
                toast.success(`You have ${pending.length - notifications} new booking(s)!`, {
                    icon: '🔔',
                    duration: 4000
                });
            }
            setNotifications(pending.length);
            setNotificationList(pending.slice(0, 5)); // Show latest 5
        } catch (err) {
            console.error('Failed to fetch notifications');
        }
    };

    useEffect(() => {
        fetchNotifications();
        const interval = setInterval(fetchNotifications, 30000); // Poll every 30s
        return () => clearInterval(interval);
    }, []);

    const getInitials = (name) => {
        if (!name) return 'SP';

        // 1. Handle multiple words
        const parts = name.trim().split(/\s+/);
        if (parts.length >= 2) {
            return (parts[0][0] + parts[1][0]).toUpperCase();
        }

        const word = parts[0];

        // 2. Handle camelCase (e.g., CarsSpa)
        const upperCaseMatch = word.match(/[A-Z]/g);
        if (upperCaseMatch && upperCaseMatch.length >= 2) {
            return (upperCaseMatch[0] + upperCaseMatch[1]);
        }

        // 3. Handle common compound words (e.g., Carsspa -> CS)
        const commonWords = ['spa', 'wash', 'car', 'auto', 'service', 'detail'];
        const lowerWord = word.toLowerCase();
        for (const w of commonWords) {
            const index = lowerWord.indexOf(w);
            // If the common word is not at the start, take the first letter and the start of this word
            if (index > 0) {
                return (word[0] + word[index]).toUpperCase();
            }
        }

        // 4. Fallback to 1st and a later consonant or just first two
        if (word.length >= 4) {
            // Take 1st and 4th as a guess for many 2-syllable 6-7 letter words
            return (word[0] + word[3]).toUpperCase();
        }

        return word.slice(0, 2).toUpperCase();
    };

    const links = [
        { to: '/provider', icon: <FaTachometerAlt />, label: 'Dashboard' },
        { to: '/provider/bookings', icon: <FaCalendar />, label: 'Bookings' },
        { to: '/provider/services', icon: <FaTools />, label: 'My Services' },
        { to: '/provider/prices', icon: <FaTags />, label: 'Price List' },
        { to: '/provider/reviews', icon: <FaStar />, label: 'Reviews' },
    ];

    const isActive = (path) => location.pathname === path;

    return (
        <div className="provider-layout-modern">
            {/* Sidebar Overlay (Mobile) */}
            {sidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)}></div>}

            {/* Sidebar */}
            <aside className={`provider-sidebar-modern ${sidebarOpen ? 'open' : 'closed'}`}>
                <div className="sidebar-brand-provider">
                    <div className="brand-avatar-provider">
                        {getInitials(user?.name || 'Provider')}
                    </div>
                    <div className="brand-text-provider">
                        <span className="brand-title-provider">{user?.name || 'Provider'}</span>
                        <span className="brand-subtitle-provider">Service Provider</span>
                    </div>
                </div>

                <nav className="provider-nav-modern">
                    {links.map(l => (
                        <Link
                            key={l.to}
                            to={l.to}
                            className={`nav-item-provider ${isActive(l.to) ? 'active' : ''}`}
                            onClick={() => window.innerWidth < 992 && setSidebarOpen(false)}
                        >
                            <span className="nav-icon-provider">{l.icon}</span>
                            <span className="nav-label-provider">{l.label}</span>
                            {l.to === '/provider/bookings' && notifications > 0 && (
                                <span className="nav-badge-provider">{notifications}</span>
                            )}
                        </Link>
                    ))}
                </nav>

                <div className="provider-footer-modern">
                    <div className="user-card-provider">
                        <div className="user-avatar-provider">
                            {user?.name?.charAt(0)?.toUpperCase() || 'P'}
                        </div>
                        <div className="user-info-provider">
                            <span className="user-name-provider">{user?.name || 'Provider'}</span>
                            <span className="user-role-provider">Partner Account</span>
                        </div>
                        <button
                            className="logout-btn-provider"
                            onClick={() => { logout(); navigate('/'); }}
                            title="Logout"
                        >
                            <FaSignOutAlt />
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className={`provider-main-modern ${sidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
                {/* Header */}
                <header className="provider-header-modern">
                    <div className="header-left">
                        <button className="sidebar-toggle-btn" onClick={() => setSidebarOpen(!sidebarOpen)}>
                            <FaBars />
                        </button>
                        <div className="header-search">
                            <FaSearch />
                            <input type="text" placeholder="Search bookings..." />
                        </div>
                    </div>
                    <div className="header-right">
                        <button className="header-btn" onClick={toggleTheme} title="Toggle Theme">
                            {theme === 'dark' ? <FaSun /> : <FaMoon />}
                        </button>
                        <div className="notification-dropdown">
                            <button className="header-btn" onClick={() => setShowNotifications(!showNotifications)}>
                                <FaBell />
                                {notifications > 0 && <span className="notification-badge-red">{notifications}</span>}
                            </button>
                            {showNotifications && (
                                <div className="notification-panel-premium">
                                    <div className="notification-header-premium">
                                        <h4>Pending Bookings</h4>
                                        <button className="clear-all-btn-premium" onClick={() => setShowNotifications(false)}>Close</button>
                                    </div>
                                    <div className="notification-list-premium">
                                        {notificationList.length > 0 ? notificationList.map((notif, i) => (
                                            <div key={i} className="notification-item-premium" onClick={() => { navigate('/provider/bookings'); setShowNotifications(false); }}>
                                                <div className="notification-icon-premium"><FaCalendar /></div>
                                                <div className="notification-content-premium">
                                                    <p>New booking for <strong>{notif.vehicle_type_name}</strong></p>
                                                    <span className="notification-time-premium">{new Date(notif.booking_date).toLocaleDateString()}</span>
                                                </div>
                                            </div>
                                        )) : (
                                            <div className="no-notif">No pending bookings</div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                        <div className="header-user">
                            <div className="header-user-avatar">
                                <FaUser />
                            </div>
                            <span className="header-user-name">{user?.name}</span>
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <div className="provider-content-modern">
                    <div className="page-header-provider">
                        <h1 className="page-title-provider">{title}</h1>
                    </div>
                    {children}
                </div>
            </main>
        </div>
    );
};

export const ProviderDashboard = () => {
    const [bookings, setBookings] = useState([]);
    const [services, setServices] = useState([]);
    const [prices, setPrices] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [bookingsRes, servicesRes, pricesRes] = await Promise.all([
                    api.get('/bookings'),
                    api.get('/services/all').catch(() => ({ data: [] })),
                    api.get('/prices').catch(() => ({ data: [] }))
                ]);
                setBookings(bookingsRes.data);
                setServices(servicesRes.data);
                setPrices(pricesRes.data);
            } catch (err) {
                toast.error('Failed to load dashboard data');
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const pending = bookings.filter(b => b.status === 0).length;
    const confirmed = bookings.filter(b => b.status === 1).length;
    const cancelled = bookings.filter(b => b.status === 2).length;
    const totalRevenue = bookings
        .filter(b => b.status === 1)
        .reduce((sum, b) => sum + parseFloat(b.total_amount || 0), 0);

    const recentBookings = bookings.slice(0, 5);

    const statCards = [
        { icon: <FaCalendar />, label: 'Total Bookings', value: bookings.length, color: 'blue', trend: 'All time' },
        { icon: <FaClock />, label: 'Pending', value: pending, color: 'orange', trend: 'Needs action' },
        { icon: <FaCheck />, label: 'Confirmed', value: confirmed, color: 'green', trend: 'Completed' },
        { icon: <FaMoneyBillWave />, label: 'Revenue', value: `₹${totalRevenue.toLocaleString()}`, color: 'purple', trend: 'From confirmed' },
    ];

    const getColorClass = (color) => ({
        blue: 'stat-blue', orange: 'stat-orange', green: 'stat-green', purple: 'stat-purple'
    }[color] || 'stat-blue');

    if (loading) return (
        <ProviderLayout title="Dashboard">
            <div className="dashboard-loading">
                <div className="loading-spinner"></div>
                <p>Loading dashboard...</p>
            </div>
        </ProviderLayout>
    );

    return (
        <ProviderLayout title="Dashboard">
            <div className="dashboard-provider-modern">
                {/* Stats Grid */}
                <div className="stats-grid-provider">
                    {statCards.map((card, i) => (
                        <div className={`stat-card-provider ${getColorClass(card.color)}`} key={i}>
                            <div className="stat-card-header-provider">
                                <div className="stat-icon-wrapper-provider">{card.icon}</div>
                                <span className="stat-trend-provider">{card.trend}</span>
                            </div>
                            <div className="stat-card-body-provider">
                                <h3 className="stat-value-provider">{card.value}</h3>
                                <p className="stat-label-provider">{card.label}</p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Dashboard Content */}
                <div className="dashboard-content-provider">
                    {/* Recent Bookings */}
                    <div className="dashboard-card-provider">
                        <div className="card-header-provider">
                            <h3><FaCalendar /> Recent Bookings</h3>
                            <Link to="/provider/bookings" className="view-all-link">View All →</Link>
                        </div>
                        <div className="card-body-provider">
                            {recentBookings.length === 0 ? (
                                <div className="empty-state">
                                    <FaCalendar className="empty-icon" />
                                    <p>No bookings yet</p>
                                </div>
                            ) : (
                                <div className="recent-bookings-list-provider">
                                    {recentBookings.map(booking => (
                                        <div className="booking-item-provider" key={booking.id}>
                                            <div className="booking-info-provider">
                                                <div className="booking-avatar-provider">{booking.user_name?.charAt(0)}</div>
                                                <div className="booking-details-provider">
                                                    <h4>{booking.user_name}</h4>
                                                    <p>{booking.service_name} • {booking.vehicle_name}</p>
                                                </div>
                                            </div>
                                            <div className="booking-meta-provider">
                                                <span className={`status-pill status-${booking.status}`}>
                                                    {booking.status === 0 ? 'Pending' : booking.status === 1 ? 'Confirmed' : 'Cancelled'}
                                                </span>
                                                <span className="booking-amount-provider">₹{booking.total_amount}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Quick Stats */}
                    <div className="dashboard-card-provider">
                        <div className="card-header-provider">
                            <h3><FaChartLine /> Business Overview</h3>
                        </div>
                        <div className="card-body-provider">
                            <div className="overview-stats">
                                <div className="overview-item">
                                    <span className="overview-icon"><FaWrench /></span>
                                    <div className="overview-details">
                                        <span className="overview-value">{services.length}</span>
                                        <span className="overview-label">Custom Services</span>
                                    </div>
                                </div>
                                <div className="overview-item">
                                    <span className="overview-icon"><FaTags /></span>
                                    <div className="overview-details">
                                        <span className="overview-value">{prices.length}</span>
                                        <span className="overview-label">Active Prices</span>
                                    </div>
                                </div>
                                <div className="overview-item">
                                    <span className="overview-icon"><FaCar /></span>
                                    <div className="overview-details">
                                        <span className="overview-value">{new Set(bookings.map(b => b.vehicle_name)).size}</span>
                                        <span className="overview-label">Vehicle Types</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </ProviderLayout>
    );
};

export const ProviderBookings = () => {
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

    useEffect(() => { load(); }, []);

    useEffect(() => {
        let filtered = bookings;
        if (filter !== 'all') {
            filtered = filtered.filter(b => b.status === parseInt(filter));
        }
        if (searchTerm) {
            filtered = filtered.filter(b =>
                b.user_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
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
        } catch {
            toast.error('Error updating booking');
        }
    };

    const statusConfig = {
        0: { label: 'Pending', class: 'status-pending', icon: <FaClock /> },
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
        <ProviderLayout title="My Bookings">
            <div className="bookings-page-provider">
                {/* Stats Cards */}
                <div className="booking-stats-provider">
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
                <div className="toolbar-provider">
                    <div className="toolbar-search">
                        <FaSearch />
                        <input
                            type="text"
                            placeholder="Search bookings..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <button className="btn-toolbar" onClick={load}><FaSync /> Refresh</button>
                </div>

                {/* Bookings Table */}
                {loading ? (
                    <div className="loading-container">
                        <div className="loading-spinner"></div>
                        <p>Loading bookings...</p>
                    </div>
                ) : (
                <div className="table-responsive">
                    <div className="table-container-provider">
                        <table className="data-table-provider">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Customer</th>
                                    <th>Contact</th>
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
                                                    <span className="user-name">{b.user_name}</span>
                                                </div>
                                            </td>
                                            <td>{b.mobile}</td>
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
                                                                title="Confirm"
                                                            >
                                                                <FaCheck />
                                                            </button>
                                                            <button
                                                                className="btn-action btn-reject"
                                                                onClick={() => handleStatus(b.id, 'cancel')}
                                                                title="Cancel"
                                                            >
                                                                <FaTimes />
                                                            </button>
                                                        </>
                                                    )}
                                                    <button className="btn-action btn-view" title="View">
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
                )}
            </div>
        </ProviderLayout>
    );
};

export const ProviderServices = () => {
    const [services, setServices] = useState([]);
    const [form, setForm] = useState({ serviceName: '', description: '', isActive: 1 });
    const [editing, setEditing] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [loading, setLoading] = useState(true);

    const load = async () => {
        try {
            const res = await api.get('/services/all');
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
                await api.put(`/services/${editing}`, form);
                toast.success('Service updated successfully');
            } else {
                await api.post('/services', form);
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
            await api.delete(`/services/${id}`);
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
        <ProviderLayout title="My Services">
            <div className="services-page-provider">
                {/* Header Actions */}
                <div className="page-actions-provider">
                    <button className="btn-primary-provider" onClick={openAddModal}>
                        <FaPlus /> Add Custom Service
                    </button>
                </div>

                {/* Services Grid */}
                {loading ? (
                    <div className="loading-container">
                        <div className="loading-spinner"></div>
                        <p>Loading services...</p>
                    </div>
                ) : (
                    <div className="services-grid-provider">
                        {services.length === 0 ? (
                            <div className="empty-state-large">
                                <FaTools className="empty-icon-xl" />
                                <h3>No custom services yet</h3>
                                <p>Create custom services to offer unique options to your customers</p>
                                <button className="btn-primary-provider" onClick={openAddModal}>
                                    <FaPlus /> Add Service
                                </button>
                            </div>
                        ) : (
                            services.map(service => (
                                <div className={`service-card-provider ${service.is_active ? 'active' : 'inactive'}`} key={service.id}>
                                    <div className="service-card-header-provider">
                                        <div className="service-icon-provider"><FaWrench /></div>
                                        <div className="service-actions-provider">
                                            <button className="btn-icon-provider" onClick={() => openEditModal(service)} title="Edit">
                                                <FaEdit />
                                            </button>
                                            <button className="btn-icon-provider btn-danger" onClick={() => handleDelete(service.id)} title="Delete">
                                                <FaTrash />
                                            </button>
                                        </div>
                                    </div>
                                    <div className="service-card-body-provider">
                                        <h3 className="service-name-provider">{service.service_name}</h3>
                                        <p className="service-description-provider">{service.description}</p>
                                    </div>
                                    <div className="service-card-footer-provider">
                                        <span className={`status-badge-modern ${service.is_active ? 'status-confirmed' : 'status-cancelled'}`}>
                                            {service.is_active ? <><FaCheck /> Active</> : <><FaTimes /> Inactive</>}
                                        </span>
                                        <span className="service-id-provider">ID: #{service.id}</span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}

                {/* Add/Edit Modal */}
                {showModal && (
                    <div className="modal-overlay" onClick={() => setShowModal(false)}>
                        <div className="modal-content-provider" onClick={e => e.stopPropagation()}>
                            <div className="modal-header-provider">
                                <h3>{editing ? 'Edit Service' : 'Add Custom Service'}</h3>
                                <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
                            </div>
                            <form onSubmit={handleSubmit} className="modal-form-provider">
                                <div className="form-group">
                                    <label>Service Name *</label>
                                    <input
                                        type="text"
                                        placeholder="e.g., Premium Foam Wash"
                                        value={form.serviceName}
                                        onChange={e => setForm({ ...form, serviceName: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Description *</label>
                                    <textarea
                                        placeholder="Describe what this service includes..."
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
                                <div className="modal-actions-provider">
                                    <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                                    <button type="submit" className="btn-primary-provider">
                                        {editing ? <><FaEdit /> Update</> : <><FaPlus /> Create</>}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </ProviderLayout>
    );
};

export const ProviderPricesPage = () => (
    <ProviderLayout title="Price List">
        <ProviderPrices />
    </ProviderLayout>
);

export const ProviderReviews = () => {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);

    const loadReviews = async () => {
        try {
            const res = await api.get('/feedback/provider');
            setReviews(res.data);
        } catch (err) {
            const msg = err.response?.data?.message || 'Failed to load reviews';
            toast.error(msg);
            console.error('Reviews load error:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadReviews();
    }, []);

    const renderStars = (rating) => {
        return [...Array(5)].map((_, i) => (
            <FaStar key={i} className={i < rating ? 'star-active' : 'star-inactive'} />
        ));
    };

    return (
        <ProviderLayout title="Customer Reviews">
            <div className="reviews-page-provider">
                {loading ? (
                    <div className="loading-container">
                        <div className="loading-spinner"></div>
                        <p>Loading reviews...</p>
                    </div>
                ) : (
                    <div className="reviews-container-provider">
                        {reviews.length === 0 ? (
                            <div className="empty-state-large">
                                <FaStar className="empty-icon-xl" />
                                <h3>No reviews yet</h3>
                                <p>Encourage your customers to leave feedback after a service!</p>
                            </div>
                        ) : (
                            <div className="reviews-grid-provider">
                                {reviews.map(r => (
                                    <div className="review-card-provider" key={r.id}>
                                        <div className="review-header-provider">
                                            <div className="reviewer-info">
                                                <div className="reviewer-avatar">{r.user_name?.charAt(0)}</div>
                                                <div className="reviewer-details">
                                                    <h4>{r.user_name}</h4>
                                                    <span className="review-date">{new Date(r.created_at).toLocaleDateString()}</span>
                                                </div>
                                            </div>
                                            <div className="review-rating">
                                                {renderStars(r.rating)}
                                            </div>
                                        </div>
                                        <div className="review-body-provider">
                                            <h5 className="review-subject">{r.subject}</h5>
                                            <p className="review-text">"{r.message}"</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </ProviderLayout>
    );
};
