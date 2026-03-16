import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axiosInstance';
import { FaCar, FaMapMarkerAlt, FaPhone, FaArrowRight } from 'react-icons/fa';

const Providers = () => {
    const [providers, setProviders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/providers')
            .then(r => setProviders(r.data))
            .catch(() => { })
            .finally(() => setLoading(false));
    }, []);

    return (
        <div className="page-container">
            <div className="page-header">
                <div className="container">
                    <h1>Our Service Providers</h1>
                    <p>Choose a provider to book your car wash appointment</p>
                </div>
            </div>
            <div className="container">
                {loading ? (
                    <div className="loading-grid">
                        {[1, 2, 3].map(i => <div key={i} className="skeleton-card" />)}
                    </div>
                ) : providers.length === 0 ? (
                    <div className="empty-state">
                        <FaCar />
                        <p>No providers available at the moment.</p>
                    </div>
                ) : (
                    <div className="providers-list-grid">
                        {providers.map(p => (
                            <div className="provider-list-card" key={p.id}>
                                <div className="provider-card-header">
                                    <div className="provider-avatar-lg"><FaCar /></div>
                                    <div>
                                        <h3>{p.name}</h3>
                                        <span className={`status-badge ${p.is_active ? 'active' : 'inactive'}`}>
                                            {p.is_active ? '✓ Active' : 'Inactive'}
                                        </span>
                                    </div>
                                </div>
                                <div className="provider-card-body">
                                    <p><FaMapMarkerAlt /> {p.address}</p>
                                    <p><FaPhone /> {p.mobile1}</p>
                                    {p.mobile2 && <p><FaPhone /> {p.mobile2}</p>}
                                    <p>📧 {p.email}</p>
                                    {p.gst && <p>🏢 GST: {p.gst}</p>}
                                </div>
                                <Link to={`/booking/${p.id}`} className="btn btn-primary">
                                    Book Appointment <FaArrowRight />
                                </Link>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Providers;
