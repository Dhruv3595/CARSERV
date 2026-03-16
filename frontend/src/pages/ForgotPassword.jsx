import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axiosInstance';
import toast from 'react-hot-toast';
import { FaCar, FaKey } from 'react-icons/fa';

const ForgotPassword = () => {
    const navigate = useNavigate();
    const [form, setForm] = useState({ email: '', dob: '' });
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.post('/auth/forgot-password', form);
            toast.success('New password sent to your email!');
            navigate('/login');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Account not found');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card">
                <div className="auth-logo"><FaCar /> Car<span className="brand-accent">Serv</span></div>
                <div className="otp-icon"><FaKey /></div>
                <h2>Account Recovery</h2>
                <p className="auth-subtitle">Enter your email and date of birth to receive a new password</p>
                <form onSubmit={handleSubmit} className="auth-form">
                    <div className="form-group">
                        <label>Email Address</label>
                        <input type="email" placeholder="you@example.com" value={form.email}
                            onChange={e => setForm({ ...form, email: e.target.value })} required />
                    </div>
                    <div className="form-group">
                        <label>Date of Birth</label>
                        <input type="date" value={form.dob}
                            onChange={e => setForm({ ...form, dob: e.target.value })} required />
                    </div>
                    <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
                        {loading ? 'Sending...' : 'Send New Password'}
                    </button>
                </form>
                <p className="auth-footer"><Link to="/login">← Back to Login</Link></p>
            </div>
        </div>
    );
};

export default ForgotPassword;
