import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { FaCar, FaEye, FaEyeSlash } from 'react-icons/fa';

const ProviderLogin = () => {
    const { providerLogin } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({ email: '', password: '' });
    const [loading, setLoading] = useState(false);
    const [showPass, setShowPass] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const user = await providerLogin(form.email, form.password);
            toast.success(`Welcome back, ${user.name}!`);
            navigate('/provider');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card">
                <div className="auth-logo"><FaCar /> Car<span className="brand-accent">Serv</span></div>
                <h2>Provider Portal</h2>
                <p className="auth-subtitle">Sign in to manage your services</p>
                <form onSubmit={handleSubmit} className="auth-form">
                    <div className="form-group">
                        <label>Provider Email</label>
                        <input type="email" placeholder="you@provider.com" value={form.email}
                            onChange={e => setForm({ ...form, email: e.target.value })} required />
                    </div>
                    <div className="form-group">
                        <label>Password</label>
                        <div className="input-with-icon">
                            <input type={showPass ? 'text' : 'password'} placeholder="••••••••"
                                value={form.password}
                                onChange={e => setForm({ ...form, password: e.target.value })} required />
                            <button type="button" className="icon-btn" onClick={() => setShowPass(!showPass)}>
                                {showPass ? <FaEyeSlash /> : <FaEye />}
                            </button>
                        </div>
                    </div>
                    <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
                        {loading ? 'Authenticating...' : 'Sign In as Provider'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ProviderLogin;
