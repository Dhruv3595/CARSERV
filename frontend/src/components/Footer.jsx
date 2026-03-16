import { Link } from 'react-router-dom';
import { FaCar, FaPhone, FaEnvelope, FaMapMarkerAlt, FaFacebook, FaInstagram, FaTwitter, FaUserCog, FaStore } from 'react-icons/fa';

const Footer = () => (
    <footer className="footer">
        <div className="footer-container">
            <div className="footer-section">
                <div className="footer-brand">
                    <FaCar /> Car<span className="brand-accent">Serv</span>
                </div>
                <p>Professional car washing services with expert technicians and modern equipment.</p>
                <div className="social-links">
                    <a href="#"><FaFacebook /></a>
                    <a href="#"><FaInstagram /></a>
                    <a href="#"><FaTwitter /></a>
                </div>
            </div>
            <div className="footer-section">
                <h4>Explore</h4>
                <ul>
                    <li><Link to="/">Home</Link></li>
                    <li><Link to="/about">About Us</Link></li>
                    <li><Link to="/services">Services</Link></li>
                    <li><Link to="/providers">Our Providers</Link></li>
                </ul>
            </div>
            <div className="footer-section">
                <h4>Partners</h4>
                <ul>
                    <li><Link to="/provider-login" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <FaStore className="brand-accent" /> Provider Login
                    </Link></li>
                    <li><Link to="/admin-login" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <FaUserCog className="brand-accent" /> Admin Login
                    </Link></li>
                </ul>
            </div>
            <div className="footer-section">
                <h4>Contact & Hours</h4>
                <p><FaMapMarkerAlt /> Gujarat, India</p>
                <p><FaPhone /> +91 7359774363</p>
                <p><FaEnvelope /> info@carserv.com</p>
                <div className="mt-1">
                    <p style={{ fontSize: '0.8rem', color: '#888' }}>Mon - Fri: 09AM - 09PM</p>
                    <p style={{ fontSize: '0.8rem', color: '#888' }}>Sat - Sun: 09AM - 12PM</p>
                </div>
            </div>
        </div>
        <div className="footer-bottom">
            <p>© 2026 CarServ. All Rights Reserved.</p>
        </div>
    </footer>
);

export default Footer;
