import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axiosInstance';
import toast from 'react-hot-toast';
import { FaCar, FaCalendar, FaMoneyBillWave } from 'react-icons/fa';

const Booking = () => {
    const { providerId } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [provider, setProvider] = useState(null);
    const [vehicles, setVehicles] = useState([]);
    const [services, setServices] = useState([]);
    const [form, setForm] = useState({ vehicleTypeId: '', serviceId: '', schedule: '', totalAmount: '' });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!user) { navigate('/login'); return; }
        Promise.all([
            api.get('/providers').then(r => setProvider(r.data.find(p => p.id == providerId))),
            api.get('/vehicles').then(r => setVehicles(r.data)),
        ]);
    }, [providerId]);

    const handleVehicleChange = async (vehicleId) => {
        setForm(f => ({ ...f, vehicleTypeId: vehicleId, serviceId: '', totalAmount: '' }));
        if (!vehicleId) { setServices([]); return; }
        try {
            // Get services and prices for this provider and vehicle type
            const res = await api.get(`/prices/services-by-vehicle/${providerId}/${vehicleId}`);
            setServices(res.data);
        } catch (err) {
            console.error('Fetch services error:', err);
            setServices([]); 
        }
    };

    const handleServiceChange = async (serviceId) => {
        setForm(f => ({ ...f, serviceId }));
        if (!serviceId || !form.vehicleTypeId) return;
        const service = services.find(s => s.id == serviceId);
        setForm(f => ({ ...f, serviceId, totalAmount: service?.price || '' }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.vehicleTypeId || !form.serviceId || !form.schedule || !form.totalAmount)
            return toast.error('Please fill all fields');
        setLoading(true);
        try {
            await api.post('/bookings', { ...form, providerId: parseInt(providerId) });
            toast.success('Booking submitted! Waiting for confirmation.');
            navigate('/my-bookings');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Booking failed');
        } finally {
            setLoading(false);
        }
    };

    const minDate = new Date().toISOString().slice(0, 16);

    return (
        <div className="page-container">
            <div className="page-header">
                <div className="container">
                    <h1>Book Appointment</h1>
                    <p>Schedule your car wash at {provider?.name || 'provider'}</p>
                </div>
            </div>
            <div className="container">
                <div className="booking-layout">
                    {provider && (
                        <div className="booking-provider-info">
                            <div className="provider-info-card">
                                <FaCar className="provider-icon" />
                                <h3>{provider.name}</h3>
                                <p>📍 {provider.address}</p>
                                <p>📞 {provider.mobile1}</p>
                            </div>
                            <div className="booking-user-info">
                                <h4>Your Details</h4>
                                <p>👤 {user?.name}</p>
                                <p>📧 {user?.email}</p>
                            </div>
                        </div>
                    )}
                    <div className="booking-form-card">
                        <form onSubmit={handleSubmit} className="booking-form">
                            <h3>Booking Details</h3>
                            <div className="form-group">
                                <label><FaCar /> Vehicle Type</label>
                                <select value={form.vehicleTypeId} onChange={e => handleVehicleChange(e.target.value)} required>
                                    <option value="">Select vehicle type...</option>
                                    {vehicles.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
                                </select>
                            </div>
                            <div className="form-group">
                                <label><FaCar /> Service</label>
                                <select value={form.serviceId} onChange={e => handleServiceChange(e.target.value)} required
                                    disabled={!form.vehicleTypeId}>
                                    <option value="">
                                        {form.vehicleTypeId ? (services.length ? 'Select service...' : 'No services available') : 'Select vehicle first'}
                                    </option>
                                    {services.map(s => <option key={s.id} value={s.id}>{s.service_name}</option>)}
                                </select>
                            </div>
                            <div className="form-group">
                                <label><FaMoneyBillWave /> Price</label>
                                <input type="text" value={form.totalAmount ? `₹ ${form.totalAmount}` : ''} readOnly
                                    placeholder="Auto-filled after selecting service" className="price-input" />
                            </div>
                            <div className="form-group">
                                <label><FaCalendar /> Schedule Date & Time</label>
                                <input type="datetime-local" value={form.schedule} min={minDate}
                                    onChange={e => setForm({ ...form, schedule: e.target.value })} required />
                            </div>
                            <div className="form-actions">
                                <button type="submit" className="btn btn-primary" disabled={loading}>
                                    {loading ? 'Booking...' : 'Confirm Booking'}
                                </button>
                                <button type="button" className="btn btn-outline" onClick={() => navigate(-1)}>Cancel</button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Booking;
