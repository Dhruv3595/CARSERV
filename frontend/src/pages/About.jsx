import { FaCar, FaUsers, FaShieldAlt, FaLeaf, FaTrophy, FaHandshake } from 'react-icons/fa';
import { Link } from 'react-router-dom';

const About = () => (
    <div className="page-container">
        {/* HEADER */}
        <div className="page-header">
            <div className="container">
                <h1>About CarServ</h1>
                <p>Your trusted partner for professional car care in Gujarat</p>
            </div>
        </div>

        <div className="container">

            {/* WHO WE ARE */}
            <section className="about-section">
                <div className="about-grid">
                    <div className="about-text">
                        <span className="section-tag">Who We Are</span>
                        <h2>Gujarat's Premier Car Wash Network</h2>
                        <p>
                            CarServ was founded with a simple mission — to make professional car washing accessible,
                            affordable, and convenient for every vehicle owner in Gujarat. Since our inception, we have
                            grown into a trusted network of certified service providers delivering world-class car care.
                        </p>
                        <p>
                            We connect vehicle owners with the best local car wash professionals, offering a seamless
                            online booking experience, transparent pricing, and guaranteed quality service.
                        </p>
                        <Link to="/providers" className="btn btn-primary">Find a Provider</Link>
                    </div>
                    <div className="about-visual">
                        <div className="about-stats-box">
                            <div className="about-stat"><span>1500+</span><p>Cars Washed</p></div>
                            <div className="about-stat"><span>50+</span><p>Expert Technicians</p></div>
                            <div className="about-stat"><span>15+</span><p>Years Experience</p></div>
                            <div className="about-stat"><span>98%</span><p>Happy Clients</p></div>
                        </div>
                    </div>
                </div>
            </section>

            {/* OUR VALUES */}
            <section className="features-section" style={{ padding: '2rem 0' }}>
                <div className="section-header">
                    <span className="section-tag">Our Values</span>
                    <h2>What Drives Us</h2>
                </div>
                <div className="features-grid">
                    {[
                        { icon: <FaShieldAlt />, title: 'Quality Guaranteed', desc: '100% satisfaction guarantee on every wash. If you\'re not happy, we fix it.' },
                        { icon: <FaUsers />, title: 'Expert Team', desc: 'All our technicians are trained, certified and background-verified.' },
                        { icon: <FaLeaf />, title: 'Eco-Friendly', desc: 'We use biodegradable products and water-saving technology to protect the planet.' },
                        { icon: <FaTrophy />, title: 'Best in Class', desc: 'Award-winning car care services using state-of-the-art equipment.' },
                        { icon: <FaCar />, title: 'All Vehicle Types', desc: 'From 2-wheelers to SUVs, we handle every type of vehicle with care.' },
                        { icon: <FaHandshake />, title: 'Trusted Network', desc: 'All providers are vetted partners who meet our strict quality standards.' },
                    ].map((v, i) => (
                        <div className="feature-card" key={i}>
                            <div className="feature-icon">{v.icon}</div>
                            <h3>{v.title}</h3>
                            <p>{v.desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* CTA */}
            <section className="cta-section" style={{ marginBottom: '3rem' }}>
                <div className="container">
                    <h2>Ready to Experience the Difference?</h2>
                    <p>Join thousands of satisfied customers across Gujarat.</p>
                    <Link to="/register" className="btn btn-primary btn-lg">Get Started Today</Link>
                </div>
            </section>

        </div>
    </div>
);

export default About;
