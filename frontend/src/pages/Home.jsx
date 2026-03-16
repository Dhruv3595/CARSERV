import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaCar, FaShieldAlt, FaUsers, FaCheckCircle, FaArrowRight, FaStar, FaWater, FaSprayCan, FaMapMarkerAlt, FaPhone } from 'react-icons/fa';
import api from '../api/axiosInstance';

const Counter = ({ end, label }) => {
    const [count, setCount] = useState(0);
    useEffect(() => {
        let start = 0;
        const step = Math.ceil(end / 60);
        const timer = setInterval(() => {
            start += step;
            if (start >= end) { setCount(end); clearInterval(timer); }
            else setCount(start);
        }, 30);
        return () => clearInterval(timer);
    }, [end]);
    return (
        <div className="home-stat-item">
            <span className="home-stat-number">{count}+</span>
            <span className="home-stat-label">{label}</span>
        </div>
    );
};

const Home = () => {
    const [providers, setProviders] = useState([]);
    const [services, setServices] = useState([]);

    useEffect(() => {
        api.get('/providers').then(r => setProviders(r.data.slice(0, 3))).catch(() => { });
        api.get('/services').then(r => setServices(r.data)).catch(() => { });
    }, []);

    const serviceIcons = [<FaCar />, <FaWater />, <FaSprayCan />, <FaShieldAlt />];

    return (
        <div className="home-page">
            {/* HERO */}
            <section className="hero">
                <div className="hero-bg"></div>
                <div className="hero-content">
                    <div className="hero-text">
                        <span className="hero-badge">✦ Professional Car Care</span>
                        <h1 className="hero-title">
                            Premium Car<br />
                            <span className="gradient-text">Washing Services</span>
                        </h1>
                        <p className="hero-desc">Experience the finest car wash services with state-of-the-art equipment and expert technicians. Your car deserves the best care.</p>
                        <div className="hero-actions">
                            <Link to="/providers" className="btn btn-primary">Book Now <FaArrowRight /></Link>
                            <Link to="/services" className="btn btn-outline">Our Services</Link>
                        </div>
                    </div>
                    <div className="hero-visual">
                        <div className="hero-car-glow">
                            <FaCar className="hero-car-icon" />
                        </div>
                    </div>
                </div>
                <div className="hero-wave">
                    <svg viewBox="0 0 1440 80" preserveAspectRatio="none"><path d="M0,40 C360,80 1080,0 1440,40 L1440,80 L0,80 Z" fill="var(--bg-primary)" /></svg>
                </div>
            </section>

            {/* WHY CHOOSE US */}
            <section className="features-section">
                <div className="container">
                    <div className="section-header">
                        <span className="section-tag">Why Choose Us</span>
                        <h2>The CarServ Difference</h2>
                    </div>
                    <div className="features-grid">
                        {[
                            { icon: <FaShieldAlt />, title: 'Quality Guaranteed', desc: 'We stand behind every wash with our 100% satisfaction guarantee.' },
                            { icon: <FaUsers />, title: 'Expert Technicians', desc: 'Our team of trained professionals handles your car with utmost care.' },
                            { icon: <FaCar />, title: 'Modern Equipment', desc: 'State-of-the-art washing equipment for the deepest clean.' },
                            { icon: <FaCheckCircle />, title: 'Eco-Friendly', desc: 'Biodegradable products and water-saving technology.' },
                        ].map((f, i) => (
                            <div className="feature-card" key={i}>
                                <div className="feature-icon">{f.icon}</div>
                                <h3>{f.title}</h3>
                                <p>{f.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* STATS */}
            <section className="home-stats-section">
                <div className="container home-stats-container">
                    <Counter end={1500} label="Cars Washed" />
                    <Counter end={50} label="Expert Technicians" />
                    <Counter end={15} label="Years Experience" />
                    <Counter end={98} label="Happy Clients %" />
                </div>
            </section>

            {/* SERVICES */}
            <section className="services-section">
                <div className="container">
                    <div className="section-header">
                        <span className="section-tag">What We Offer</span>
                        <h2>Our Services</h2>
                    </div>
                    <div className="services-grid">
                        {services.length > 0 ? services.map((s, i) => (
                            <div className="service-card" key={s.id}>
                                <div className="service-icon">{serviceIcons[i % serviceIcons.length]}</div>
                                <h3>{s.service_name}</h3>
                                <p>{s.description}</p>
                                <Link to="/providers" className="service-link">Book Now <FaArrowRight /></Link>
                            </div>
                        )) : ['Exterior Washing', 'Foam Washing', 'Interior Cleaning', 'Touchless Wash'].map((name, i) => (
                            <div className="service-card" key={i}>
                                <div className="service-icon">{serviceIcons[i]}</div>
                                <h3>{name}</h3>
                                <p>Professional {name.toLowerCase()} service for your vehicle.</p>
                                <Link to="/providers" className="service-link">Book Now <FaArrowRight /></Link>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* PROVIDERS */}
            {providers.length > 0 && (
                <section className="providers-section">
                    <div className="container">
                        <div className="section-header">
                            <span className="section-tag">Our Network</span>
                            <h2>Trusted Service Providers</h2>
                            <p className="section-subtitle">Handpicked partners who deliver excellence, every time.</p>
                        </div>
                        <div className="providers-grid">
                            {providers.map((p, i) => (
                                <div className="provider-card" key={p.id}>
                                    <div className="provider-banner">
                                        <div className="provider-banner-pattern"></div>
                                    </div>
                                    <div className="provider-avatar">
                                        <FaCar />
                                        <span className="provider-verified"><FaCheckCircle /></span>
                                    </div>
                                    <div className="provider-body">
                                        <h3>{p.name}</h3>
                                        <div className="provider-rating">
                                            <FaStar /><FaStar /><FaStar /><FaStar /><FaStar />
                                            <span>5.0</span>
                                        </div>
                                        <div className="provider-info-row">
                                            <FaMapMarkerAlt className="provider-info-icon" />
                                            <span>{p.address}</span>
                                        </div>
                                        <div className="provider-info-row">
                                            <FaPhone className="provider-info-icon" />
                                            <span>{p.mobile1}</span>
                                        </div>
                                        <Link to={`/booking/${p.id}`} className="provider-book-btn">
                                            Book Appointment <FaArrowRight />
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="text-center mt-2">
                            <Link to="/providers" className="btn btn-outline-primary">View All Providers <FaArrowRight /></Link>
                        </div>
                    </div>
                </section>
            )}

            {/* TESTIMONIALS */}
            <section className="testimonials-section">
                <div className="container">
                    <div className="section-header">
                        <span className="section-tag">Testimonials</span>
                        <h2>What Our Clients Say</h2>
                    </div>
                    <div className="testimonials-grid">
                        {[
                            { name: 'Raj Patel', role: 'Regular Customer', text: 'Amazing service! My car looks brand new after every wash. Highly recommended!', rating: 5 },
                            { name: 'Priya Shah', role: 'Business Owner', text: 'I bring all my company vehicles here. Professional team, great results every time.', rating: 5 },
                            { name: 'Amit Kumar', role: 'Car Enthusiast', text: 'Best car wash in the city. The foam wash service is outstanding.', rating: 5 },
                        ].map((t, i) => (
                            <div className="testimonial-card" key={i}>
                                <div className="testimonial-stars">{[...Array(t.rating)].map((_, starIndex) => <FaStar key={starIndex} />)}</div>
                                <p>"{t.text}"</p>
                                <div className="testimonial-author">
                                    <div className="author-avatar">{t.name[0]}</div>
                                    <div>
                                        <strong>{t.name}</strong>
                                        <span>{t.role}</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="cta-section">
                <div className="container">
                    <h2>Ready for a Sparkling Clean Car?</h2>
                    <p>Book your appointment today and experience the CarServ difference.</p>
                    <Link to="/providers" className="btn btn-primary btn-lg">Book Your Wash Now <FaArrowRight /></Link>
                </div>
            </section>
        </div>
    );
};

export default Home;
