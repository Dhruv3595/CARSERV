import { useState } from 'react';
import api from '../api/axiosInstance';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { FaEnvelope } from 'react-icons/fa';

const Feedback = () => {
    const { user } = useAuth();
    const [form, setForm] = useState({ subject: '', message: '' });
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!user) return toast.error('Please login to submit feedback');
        setLoading(true);
        try {
            await api.post('/feedback', form);
            toast.success('Thank you for your feedback!');
            setForm({ subject: '', message: '' });
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to submit');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="page-container">
            <div className="page-header">
                <div className="container">
                    <h1>Send Feedback</h1>
                    <p>We value your opinion and suggestions</p>
                </div>
            </div>
            <div className="container">
                <div className="feedback-form-card">
                    <div className="feedback-icon"><FaEnvelope /></div>
                    <h2>Share Your Experience</h2>
                    <form onSubmit={handleSubmit} className="auth-form">
                        <div className="form-group">
                            <label>Subject</label>
                            <input type="text" placeholder="Feedback subject" value={form.subject}
                                onChange={e => setForm({ ...form, subject: e.target.value })} required />
                        </div>
                        <div className="form-group">
                            <label>Message</label>
                            <textarea placeholder="Tell us about your experience..." rows={5} value={form.message}
                                onChange={e => setForm({ ...form, message: e.target.value })} required />
                        </div>
                        <button type="submit" className="btn btn-primary btn-full" disabled={loading || !user}>
                            {loading ? 'Sending...' : user ? 'Send Feedback' : 'Login to Submit Feedback'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Feedback;
