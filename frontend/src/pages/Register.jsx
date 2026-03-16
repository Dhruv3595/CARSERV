import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axiosInstance';
import toast from 'react-hot-toast';
import { FaCar, FaCheckCircle, FaEye, FaEyeSlash } from 'react-icons/fa';

const Register = () => {
    const navigate = useNavigate();
    const [step, setStep] = useState(1); // 1=form, 2=otp
    const [form, setForm] = useState({ fname: '', lname: '', email: '', password: '', dob: '', city: '', mobile: '' });
    const [otp, setOtp] = useState('');
    const [sessionData, setSessionData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const handleRegister = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await api.post('/auth/register', form);
            setSessionData({ userId: res.data.userId, otpId: res.data.otpId });
            toast.success('OTP sent to your email!');
            setStep(2);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    const handleVerify = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.post('/auth/verify-otp', { ...sessionData, otp });
            toast.success('Email verified! You can now login.');
            navigate('/login');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Invalid OTP');
        } finally {
            setLoading(false);
        }
    };

    if (step === 2) return (
        <div className="auth-page">
            <div className="auth-card">
                <div className="auth-logo"><FaCar /> Car<span className="brand-accent">Serv</span></div>
                <div className="otp-icon"><FaCheckCircle /></div>
                <h2>Verify Your Email</h2>
                <p className="auth-subtitle">We sent a 6-digit OTP to <strong>{form.email}</strong></p>
                <form onSubmit={handleVerify} className="auth-form">
                    <div className="form-group">
                        <label>Enter OTP</label>
                        <input type="text" placeholder="123456" maxLength={6} value={otp}
                            onChange={e => setOtp(e.target.value)} className="otp-input" required />
                    </div>
                    <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
                        {loading ? 'Verifying...' : 'Verify Email'}
                    </button>
                </form>
                <p className="auth-footer otp-note">OTP expires in 15 minutes</p>
            </div>
        </div>
    );

    return (
        <div className="auth-page auth-page-register">
            <div className="auth-card auth-card-wide">
                <div className="auth-logo"><FaCar /> Car<span className="brand-accent">Serv</span></div>
                <h2>Create Account</h2>
                <p className="auth-subtitle">Join CarServ today</p>
                <form onSubmit={handleRegister} className="auth-form register-form">
                    <div className="form-row">
                        <div className="form-group">
                            <label>First Name</label>
                            <input type="text" placeholder="John" value={form.fname}
                                onChange={e => setForm({ ...form, fname: e.target.value })} required pattern="[a-zA-Z\s]{2,}" />
                        </div>
                        <div className="form-group">
                            <label>Last Name</label>
                            <input type="text" placeholder="Doe" value={form.lname}
                                onChange={e => setForm({ ...form, lname: e.target.value })} required pattern="[a-zA-Z\s]{2,}" />
                        </div>
                    </div>
                    <div className="form-group">
                        <label>Email Address</label>
                        <input type="email" placeholder="you@example.com" value={form.email}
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
                    <div className="form-row">
                        <div className="form-group">
                            <label>Date of Birth</label>
                            <input type="date" value={form.dob}
                                onChange={e => setForm({ ...form, dob: e.target.value })} required />
                        </div>
                        <div className="form-group">
                            <label>City</label>
                            <input type="text" placeholder="Ahmedabad" value={form.city}
                                onChange={e => setForm({ ...form, city: e.target.value })} required />
                        </div>
                    </div>
                    <div className="form-group">
                        <label>Mobile Number</label>
                        <input type="tel" placeholder="10-digit mobile" value={form.mobile}
                            onChange={e => setForm({ ...form, mobile: e.target.value })} required pattern="[0-9]{10}" />
                    </div>
                    <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
                        {loading ? 'Creating account...' : 'Create Account'}
                    </button>
                </form>
                <p className="auth-footer">Already have an account? <Link to="/login">Login</Link></p>
            </div>
        </div>
    );
};

export default Register;
