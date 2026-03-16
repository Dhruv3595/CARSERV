import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axiosInstance';
import toast from 'react-hot-toast';
import { FaStore, FaEye, FaEyeSlash } from 'react-icons/fa';

const ProviderRegister = () => {
    const navigate = useNavigate();
    const [form, setForm] = useState({ name: '', address: '', mobile1: '', email: '', password: '', gst: '' });
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const handleRegister = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await api.post('/providers/register', form);
            toast.success(res.data.message || 'Registration successful!');
            navigate('/provider-login');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card" style={{ maxWidth: '500px' }}>
                <div className="auth-logo"><FaStore /> Partner <span className="brand-accent">Portal</span></div>
                <h2>Become a Provider</h2>
                <p className="auth-subtitle">Register your car wash business</p>

                <form onSubmit={handleRegister} className="auth-form">
                    <div className="form-group">
                        <label>Business Name</label>
                        <input type="text" placeholder="Your Car Wash Name" value={form.name}
                            onChange={e => setForm({ ...form, name: e.target.value })} required />
                    </div>
                    <div className="form-group">
                        <label>Business Address</label>
                        <input type="text" placeholder="Full Address" value={form.address}
                            onChange={e => setForm({ ...form, address: e.target.value })} required />
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Mobile Number</label>
                            <input type="tel" placeholder="10-digit number" value={form.mobile1}
                                onChange={e => setForm({ ...form, mobile1: e.target.value })} required pattern="[0-9]{10}" />
                        </div>
                        <div className="form-group">
                            <label>GST Number (Optional)</label>
                            <input type="text" placeholder="GST Number" value={form.gst}
                                onChange={e => setForm({ ...form, gst: e.target.value })} />
                        </div>
                    </div>
                    <div className="form-group">
                        <label>Email Address</label>
                        <input type="email" placeholder="business@example.com" value={form.email}
                            onChange={e => setForm({ ...form, email: e.target.value })} required />
                    </div>
                    <div className="form-group">
                        <label>Password</label>
                        <div className="input-with-icon">
                            <input type={showPassword ? "text" : "password"} placeholder="Min 6 characters" value={form.password}
                                onChange={e => setForm({ ...form, password: e.target.value })} required minLength={6} />
                            <button type="button" className="icon-btn" onClick={() => setShowPassword(!showPassword)}>
                                {showPassword ? <FaEyeSlash /> : <FaEye />}
                            </button>
                        </div>
                    </div>

                    <button type="submit" className="btn btn-primary btn-full mt-1" disabled={loading}>
                        {loading ? 'Registering...' : 'Complete Registration'}
                    </button>
                </form>

                <p className="auth-footer text-center mt-1">
                    Already a partner? <Link to="/provider-login">Log In Here</Link>
                </p>
            </div>
        </div>
    );
};

export default ProviderRegister;
