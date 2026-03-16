import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { FaCar, FaEye, FaEyeSlash } from 'react-icons/fa';

const Login = () => {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({ email: '', password: '' });
    const [loading, setLoading] = useState(false);
    const [showPass, setShowPass] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Validate fields manually
        if (!form.email || !form.password) {
            toast.error('Please enter both email and password');
            return;
        }
        
        setLoading(true);
        try {
            const user = await login(form.email, form.password);
            toast.success(`Welcome back, ${user.name?.split(' ')[0]}!`);
            
            // Navigate based on role
            if (user.role === 2) {
                window.location.href = '/admin';
            } else if (user.role === 3) {
                window.location.href = '/provider';
            } else {
                window.location.href = '/';
            }
        } catch (err) {
            console.error('Login error:', err);
            toast.error(err.response?.data?.message || 'Login failed. Please check your credentials.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card">
                <div className="auth-logo"><FaCar /> Car<span className="brand-accent">Serv</span></div>
                <h2>Welcome Back</h2>
                <p className="auth-subtitle">Sign in to your account</p>
                <div className="auth-form">
                    <div className="form-group">
                        <label>Email Address</label>
                        <input type="text" placeholder="Enter your email" value={form.email}
                            onChange={e => setForm({ ...form, email: e.target.value })} />
                    </div>
                    <div className="form-group">
                        <label>Password</label>
                        <div className="input-with-icon">
                            <input type={showPass ? 'text' : 'password'} placeholder="Enter your password"
                                value={form.password}
                                onChange={e => setForm({ ...form, password: e.target.value })} />
                            <button type="button" className="icon-btn" onClick={() => setShowPass(!showPass)}>
                                {showPass ? <FaEyeSlash /> : <FaEye />}
                            </button>
                        </div>
                    </div>
                    <div className="auth-links">
                        <Link to="/forgot-password">Forgot password?</Link>
                    </div>
                    <button onClick={handleSubmit} className="btn btn-primary btn-full" disabled={loading}>
                        {loading ? 'Signing in...' : 'Sign In'}
                    </button>
                </div>
                <p className="auth-footer">Don't have an account? <Link to="/register">Create one</Link></p>
            </div>
        </div>
    );
};

export default Login;
