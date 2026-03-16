import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axiosInstance';
import { 
    FaPlus, FaEdit, FaTrash, FaCheck, FaTimes, FaTags, 
    FaCar, FaWrench, FaSync, FaSearch, FaWallet, FaMoneyBillWave
} from 'react-icons/fa';
import toast from 'react-hot-toast';

export const ProviderPrices = () => {
    const { user } = useAuth();
    const [prices, setPrices] = useState([]);
    const [services, setServices] = useState([]);
    const [vehicles, setVehicles] = useState([]);
    const [form, setForm] = useState({ serviceId: '', vehicleId: '', price: '', status: 1 });
    const [editing, setEditing] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    const load = async () => {
        setLoading(true);
        try {
            const [pricesRes, servicesRes, vehiclesRes] = await Promise.all([
                api.get('/prices'),
                api.get('/services/all'),
                api.get('/vehicles')
            ]);
            setPrices(pricesRes.data);
            setServices(servicesRes.data);
            setVehicles(vehiclesRes.data);
        } catch (err) {
            toast.error('Failed to load data');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { load(); }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editing) {
                await api.put(`/prices/${editing}`, { price: form.price, status: form.status });
                toast.success('Price updated successfully');
            } else {
                await api.post('/prices', form);
                toast.success('Price set successfully');
            }
            setForm({ serviceId: '', vehicleId: '', price: '', status: 1 });
            setEditing(null);
            setShowModal(false);
            load();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Error saving price');
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this price?')) return;
        try {
            await api.delete(`/prices/${id}`);
            toast.success('Price deleted');
            load();
        } catch (err) {
            toast.error('Error deleting price');
        }
    };

    const openEditModal = (price) => {
        setEditing(price.id);
        setForm({ 
            price: price.price, 
            status: price.status, 
            serviceId: price.service_id, 
            vehicleId: price.vehicle_id 
        });
        setShowModal(true);
    };

    const openAddModal = () => {
        setEditing(null);
        setForm({ serviceId: '', vehicleId: '', price: '', status: 1 });
        setShowModal(true);
    };

    const filteredPrices = prices.filter(p => 
        p.service_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.vehicle_name?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const stats = {
        total: prices.length,
        active: prices.filter(p => p.status === 1).length,
        inactive: prices.filter(p => p.status === 0).length,
        avgPrice: prices.length > 0 ? (prices.reduce((sum, p) => sum + parseFloat(p.price), 0) / prices.length).toFixed(2) : 0
    };

    return (
        <div className="prices-page-provider">
            {/* Stats */}
            <div className="prices-stats">
                <div className="price-stat-card">
                    <FaTags className="stat-icon" />
                    <div>
                        <span className="stat-value">{stats.total}</span>
                        <span className="stat-label">Total Prices</span>
                    </div>
                </div>
                <div className="price-stat-card active">
                    <FaCheck className="stat-icon" />
                    <div>
                        <span className="stat-value">{stats.active}</span>
                        <span className="stat-label">Active</span>
                    </div>
                </div>
                <div className="price-stat-card inactive">
                    <FaTimes className="stat-icon" />
                    <div>
                        <span className="stat-value">{stats.inactive}</span>
                        <span className="stat-label">Inactive</span>
                    </div>
                </div>
                <div className="price-stat-card revenue">
                    <FaWallet className="stat-icon" />
                    <div>
                        <span className="stat-value">₹{stats.avgPrice}</span>
                        <span className="stat-label">Avg Price</span>
                    </div>
                </div>
            </div>

            {/* Toolbar */}
            <div className="toolbar-provider">
                <div className="toolbar-search">
                    <FaSearch />
                    <input 
                        type="text" 
                        placeholder="Search prices..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="toolbar-actions">
                    <button className="btn-toolbar" onClick={load}><FaSync /> Refresh</button>
                    <button className="btn-primary-provider" onClick={openAddModal}>
                        <FaPlus /> Set New Price
                    </button>
                </div>
            </div>

            {/* Prices Grid */}
            {loading ? (
                <div className="loading-container">
                    <div className="loading-spinner"></div>
                    <p>Loading prices...</p>
                </div>
            ) : (
                <div className="prices-grid-provider">
                    {filteredPrices.length === 0 ? (
                        <div className="empty-state-large">
                            <FaTags className="empty-icon-xl" />
                            <h3>No prices set yet</h3>
                            <p>Set prices for your services to start receiving bookings</p>
                            <button className="btn-primary-provider" onClick={openAddModal}>
                                <FaPlus /> Set Your First Price
                            </button>
                        </div>
                    ) : (
                        filteredPrices.map(p => (
                            <div className={`price-card-provider ${p.status ? 'active' : 'inactive'}`} key={p.id}>
                                <div className="price-card-header">
                                    <div className="price-service-icon"><FaWrench /></div>
                                    <div className="price-actions">
                                        <button className="btn-icon-provider" onClick={() => openEditModal(p)} title="Edit">
                                            <FaEdit />
                                        </button>
                                        <button className="btn-icon-provider btn-danger" onClick={() => handleDelete(p.id)} title="Delete">
                                            <FaTrash />
                                        </button>
                                    </div>
                                </div>
                                <div className="price-card-body">
                                    <h3 className="price-service-name">{p.service_name}</h3>
                                    <div className="price-vehicle">
                                        <FaCar /> {p.vehicle_name}
                                    </div>
                                    <div className="price-amount">
                                        <span className="currency-symbol">₹</span>{parseFloat(p.price).toFixed(2)}
                                    </div>
                                </div>
                                <div className="price-card-footer">
                                    <span className={`status-badge-modern ${p.status ? 'status-confirmed' : 'status-cancelled'}`}>
                                        {p.status ? <><FaCheck /> Active</> : <><FaTimes /> Inactive</>}
                                    </span>
                                    <span className="price-id">ID: #{p.id}</span>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}

            {/* Add/Edit Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-content-provider modal-wide" onClick={e => e.stopPropagation()}>
                        <div className="modal-header-provider">
                            <h3>{editing ? 'Edit Price' : 'Set New Price'}</h3>
                            <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
                        </div>
                        <form onSubmit={handleSubmit} className="modal-form-provider">
                            {!editing && (
                                <>
                                    <div className="form-group">
                                        <label><FaWrench /> Service *</label>
                                        <select 
                                            value={form.serviceId} 
                                            onChange={e => setForm({ ...form, serviceId: e.target.value })} 
                                            required
                                        >
                                            <option value="">Select Your Service</option>
                                            {services.map(s => (
                                                <option key={s.id} value={s.id}>{s.service_name}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label><FaCar /> Vehicle Type *</label>
                                        <select 
                                            value={form.vehicleId} 
                                            onChange={e => setForm({ ...form, vehicleId: e.target.value })} 
                                            required
                                        >
                                            <option value="">Select Vehicle Type</option>
                                            {vehicles.map(v => (
                                                <option key={v.id} value={v.id}>{v.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                </>
                            )}
                            <div className="form-group">
                                <label><FaMoneyBillWave /> Price (₹) *</label>
                                <input 
                                    type="number" 
                                    placeholder="Enter price" 
                                    value={form.price} 
                                    onChange={e => setForm({ ...form, price: e.target.value })} 
                                    required 
                                    min="0" 
                                    step="0.01" 
                                />
                            </div>
                            <div className="form-group">
                                <label>Status</label>
                                <select 
                                    value={form.status} 
                                    onChange={e => setForm({ ...form, status: parseInt(e.target.value) })}
                                >
                                    <option value={1}>Active</option>
                                    <option value={0}>Inactive</option>
                                </select>
                            </div>
                            <div className="modal-actions-provider">
                                <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>
                                    Cancel
                                </button>
                                <button type="submit" className="btn-primary-provider">
                                    {editing ? <><FaEdit /> Update Price</> : <><FaPlus /> Set Price</>}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};
