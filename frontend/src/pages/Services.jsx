import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaCar, FaWater, FaSprayCan, FaShieldAlt, FaArrowRight, FaCheck } from 'react-icons/fa';
import api from '../api/axiosInstance';

const serviceIcons = [<FaCar />, <FaWater />, <FaSprayCan />, <FaShieldAlt />];
const serviceColors = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6'];

const Services = () => {
    const [services, setServices] = useState([]);
    const [prices, setPrices] = useState([]);
    const [vehicles, setVehicles] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.all([
            api.get('/services').then(r => setServices(r.data)),
            api.get('/prices').then(r => setPrices(r.data)),
            api.get('/vehicles').then(r => setVehicles(r.data)),
        ]).finally(() => setLoading(false));
    }, []);

    const getPriceForService = (serviceId) =>
        prices.filter(p => p.service_id === serviceId && p.status === 1);

    return (
        <div className="page-container">
            {/* HEADER */}
            <div className="page-header">
                <div className="container">
                    <h1>Our Services</h1>
                    <p>Professional car wash services tailored for every vehicle and budget</p>
                </div>
            </div>

            <div className="container">

                {/* SERVICES CARDS */}
                <section style={{ padding: '3rem 0' }}>
                    <div className="section-header">
                        <span className="section-tag">What We Offer</span>
                        <h2>Choose Your Service</h2>
                    </div>
                    {loading ? (
                        <div className="loading-text">Loading services...</div>
                    ) : (
                        <div className="services-detail-grid">
                            {services.map((s, i) => {
                                const servicePrices = getPriceForService(s.id);
                                return (
                                    <div className="service-detail-card" key={s.id}>
                                        <div className="service-detail-icon" style={{ color: serviceColors[i % serviceColors.length] }}>
                                            {serviceIcons[i % serviceIcons.length]}
                                        </div>
                                        <h3>{s.service_name}</h3>
                                        <p>{s.description}</p>

                                        {/* PRICING TABLE */}
                                        {servicePrices.length > 0 && (
                                            <div className="service-pricing">
                                                <h4>Pricing</h4>
                                                {servicePrices.map(p => (
                                                    <div className="price-row" key={p.id}>
                                                        <span><FaCheck /> {p.vehicle_name}</span>
                                                        <span className="price-tag">₹{p.price}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        <Link to="/providers" className="btn btn-primary btn-sm" style={{ marginTop: '1rem', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                                            Book Now <FaArrowRight />
                                        </Link>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>

                {/* WHY CHOOSE US */}
                <section className="cta-section" style={{ marginBottom: '3rem' }}>
                    <div className="container">
                        <h2>Book Your Wash Today</h2>
                        <p>Select a provider near you and schedule your car wash in minutes.</p>
                        <Link to="/providers" className="btn btn-primary btn-lg">View All Providers <FaArrowRight /></Link>
                    </div>
                </section>

            </div>
        </div>
    );
};

export default Services;
