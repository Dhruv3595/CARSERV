import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { FaCar, FaBars, FaTimes, FaUser, FaSignOutAlt, FaCalendar, FaTachometerAlt, FaCaretDown, FaOilCan, FaGem, FaSun, FaMoon } from 'react-icons/fa';

const Navbar = () => {
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const navigate = useNavigate();
    const [isOpen, setIsOpen] = useState(false);
    const [loginDropdown, setLoginDropdown] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            const isScrolled = window.scrollY > 50;
            setScrolled(isScrolled);
        };

        const handleClickOutside = (event) => {
            if (loginDropdown && !event.target.closest('.nav-dropdown-container')) {
                setLoginDropdown(false);
            }
        };

        window.addEventListener('scroll', handleScroll);
        window.addEventListener('click', handleClickOutside);

        return () => {
            window.removeEventListener('scroll', handleScroll);
            window.removeEventListener('click', handleClickOutside);
        };
    }, [loginDropdown]);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const getDashboardLink = () => {
        if (user?.role === 2) return '/admin';
        if (user?.role === 3) return '/provider';
        return '/my-bookings';
    };

    return (
        <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
            <div className="navbar-container">
                <Link to="/" className="navbar-brand">
                    <div className="logo-new">
                        <FaGem className="logo-gem" />
                        <FaCar className="logo-car-new" />
                    </div>
                    <span>Car<span className="brand-accent">Serv</span></span>
                </Link>

                <button className="hamburger" onClick={() => setIsOpen(!isOpen)}>
                    {isOpen ? <FaTimes /> : <FaBars />}
                </button>

                <ul className={`nav-links ${isOpen ? 'open' : ''}`}>
                    <li><Link to="/" onClick={() => setIsOpen(false)} className="nav-link-home">Home</Link></li>
                    <li><Link to="/about" onClick={() => setIsOpen(false)}>About</Link></li>
                    <li><Link to="/services" onClick={() => setIsOpen(false)}>Services</Link></li>
                    <li><Link to="/providers" onClick={() => setIsOpen(false)}>Providers</Link></li>

                    {user && user.role === 1 && (
                        <li><Link to="/my-bookings" onClick={() => setIsOpen(false)}>My Bookings</Link></li>
                    )}
                    {user && (user.role === 2 || user.role === 3) && (
                        <li>
                            <Link to={getDashboardLink()} onClick={() => setIsOpen(false)} className="nav-dashboard">
                                <FaTachometerAlt /> Dashboard
                            </Link>
                        </li>
                    )}

                    {!user ? (
                        <>
                            <li className="nav-dropdown-container">
                                <button
                                    className="btn-nav"
                                    onClick={(e) => { e.preventDefault(); setLoginDropdown(!loginDropdown); }}
                                    style={{ display: 'flex', alignItems: 'center', gap: '4px' }}
                                >
                                    Login <FaCaretDown />
                                </button>
                                {loginDropdown && (
                                    <ul className="nav-dropdown-menu">
                                        <li><Link to="/login" onClick={() => { setIsOpen(false); setLoginDropdown(false); }}>Customer Login</Link></li>
                                        <li><Link to="/provider-login" onClick={() => { setIsOpen(false); setLoginDropdown(false); }}>Provider Login</Link></li>
                                        <li><Link to="/admin-login" onClick={() => { setIsOpen(false); setLoginDropdown(false); }}>Admin Login</Link></li>
                                    </ul>
                                )}
                            </li>
                            <li><Link to="/register" className="btn-nav btn-nav-primary" onClick={() => setIsOpen(false)}>Sign Up</Link></li>
                            <li><Link to="/provider-terms" className="btn-nav btn-nav-primary" onClick={() => setIsOpen(false)}>Join as Provider</Link></li>
                        </>
                    ) : (
                        <li className="nav-user">
                            <Link to="/profile" className="nav-avatar" style={{ textDecoration: 'none' }} onClick={() => setIsOpen(false)}>
                                <span className="nav-avatar-circle">
                                    {user.name?.charAt(0).toUpperCase()}
                                </span>
                                <span className="nav-avatar-name">{user.name?.split(' ')[0]}</span>
                            </Link>
                            <button className="btn-nav btn-logout" onClick={handleLogout}>
                                <FaSignOutAlt /> Logout
                            </button>
                        </li>
                    )}

                    <li className="nav-theme-li">
                        <button className="theme-toggle" onClick={toggleTheme} title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}>
                            {theme === 'light' ? <FaMoon /> : <FaSun />}
                        </button>
                    </li>
                </ul>
            </div>
        </nav>
    );
};

export default Navbar;
