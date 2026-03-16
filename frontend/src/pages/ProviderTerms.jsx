import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaShieldAlt, FaCheck, FaArrowRight, FaHandshake, FaMoneyBillWave, FaUserShield, FaClipboardCheck, FaCarSide } from 'react-icons/fa';

const ProviderTerms = () => {
    const [accepted, setAccepted] = useState(false);
    const navigate = useNavigate();

    const handleContinue = () => {
        if (accepted) {
            navigate('/provider-register');
        }
    };

    const terms = [
        {
            icon: <FaHandshake />,
            title: "Join the Elite",
            text: "As a CarServ partner, you represent the highest tier of automotive care. Maintain excellence, punctuality, and professionalism in every booking."
        },
        {
            icon: <FaMoneyBillWave />,
            title: "Transparent Earnings",
            text: "Fair, fixed commission rates with weekly direct-to-bank settlements. Track every rupee through your dedicated Provider Dashboard."
        },
        {
            icon: <FaClipboardCheck />,
            title: "Performance Standards",
            text: "Our 4.0-star benchmark ensures only the best stay on the platform. We monitor quality to protect your reputation and our customer's trust."
        },
        {
            icon: <FaUserShield />,
            title: "Built-in Security",
            text: "Professional liability protocols and secure account management. You manage your business; we provide the fortress of security."
        }
    ];

    return (
        <div className="senior-design-wrapper">
            <div className="hero-section">
                <div className="hero-overlay"></div>
                <div className="container hero-content text-center">
                    <div className="premium-brand-badge">
                        <FaCarSide className="car-icon-premium" />
                        <span className="brand-text-main">Car<span className="red-accent">Serv</span></span>
                        <div className="badge-line"></div>
                        <span className="badge-tag">PARTNER PORTAL</span>
                    </div>
                    
                    <div className="seal-container">
                        <div className="seal-outer-glow"></div>
                        <div className="seal-inner">
                            <FaShieldAlt className="seal-icon" />
                        </div>
                    </div>

                    <h1 className="header-primary">Provider Partnership Terms</h1>
                    <p className="header-secondary">By joining CarServ, you're not just expanding your business—you're defining the future of car care excellence.</p>
                </div>
            </div>

            <div className="content-container">
                <div className="terms-showcase">
                    <div className="grid-overlay"></div>
                    <div className="terms-grid-premium">
                        {terms.map((term, index) => (
                            <div className="premium-card" key={index}>
                                <div className="card-top">
                                    <div className="card-icon-wrap">{term.icon}</div>
                                    <h3>{term.title}</h3>
                                </div>
                                <p>{term.text}</p>
                                <div className="card-corner-accents"></div>
                            </div>
                        ))}
                    </div>

                    <div className="official-document-view">
                        <div className="doc-header">
                            <FaClipboardCheck /> OFFICIAL AGREEMENT SUMMARY
                        </div>
                        <div className="doc-body">
                            This Partnership Agreement ("Agreement") serves as a formal covenant between you (the "Service Provider") and CarServ. By proceeding, you commit to upholding the operational integrity and customer satisfaction benchmarks established by the CarServ brand. This includes adherence to pricing transparency, service-level agreements, and data privacy protocols. Liability for on-site services remains with the provider, while CarServ facilitates the premier marketplace connection.
                        </div>
                    </div>
                </div>

                <div className="action-footer">
                    <div className="agreement-interaction">
                        <label className={`custom-checkbox-premium ${accepted ? 'checked' : ''}`}>
                            <div className="check-box-ui">
                                <input
                                    type="checkbox"
                                    checked={accepted}
                                    onChange={(e) => setAccepted(e.target.checked)}
                                />
                                <div className="inner-check">
                                    {accepted && <FaCheck />}
                                </div>
                            </div>
                            <span className="label-text">I accept the <strong>Terms & Conditions of Excellence</strong></span>
                        </label>

                        <button
                            onClick={handleContinue}
                            disabled={!accepted}
                            className={`btn-premium-continue ${accepted ? 'active' : ''}`}
                        >
                            Establish Partnership <FaArrowRight className="arrow-pulse" />
                        </button>
                    </div>
                    
                    <div className="portal-footer">
                        <span className="copyright">© 2026 CarServ • SECURE PARTNER ONBOARDING</span>
                    </div>
                </div>
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
                @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700;800;900&family=Inter:wght@400;500;600&display=swap');

                .senior-design-wrapper {
                    min-height: 100vh;
                    background: #f8fafc;
                    display: flex;
                    flex-direction: column;
                    font-family: 'Inter', sans-serif;
                    overflow-x: hidden;
                }

                /* Hero Excellence */
                .hero-section {
                    position: relative;
                    background: #0B2154;
                    padding: 100px 0 160px;
                    color: white;
                    background-image: radial-gradient(circle at 50% 50%, #1e3a8a 0%, #0B2154 100%);
                }
                .hero-overlay {
                    position: absolute;
                    inset: 0;
                    opacity: 0.15;
                    background-image: url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E");
                }
                .hero-content {
                    position: relative;
                    z-index: 5;
                }

                /* Premium Badge */
                .premium-brand-badge {
                    display: inline-flex;
                    align-items: center;
                    gap: 15px;
                    background: rgba(255, 255, 255, 0.05);
                    backdrop-filter: blur(10px);
                    padding: 8px 18px;
                    border-radius: 100px;
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    margin-bottom: 40px;
                }
                .car-icon-premium { font-size: 1.5rem; color: #D81324; }
                .brand-text-main { font-weight: 800; font-size: 1.1rem; letter-spacing: 1px; text-transform: uppercase; }
                .red-accent { color: #D81324; }
                .badge-line { width: 1px; height: 16px; background: rgba(255, 255, 255, 0.2); }
                .badge-tag { font-size: 0.75rem; font-weight: 700; letter-spacing: 2px; color: rgba(255, 255, 255, 0.7); }

                /* The Seal */
                .seal-container {
                    position: relative;
                    width: 110px;
                    height: 110px;
                    margin: 0 auto 30px;
                }
                .seal-outer-glow {
                    position: absolute;
                    inset: -5px;
                    background: radial-gradient(circle, rgba(216,19,36,0.2) 0%, transparent 70%);
                    animation: pulse-glow 3s infinite ease-in-out;
                }
                .seal-inner {
                    position: relative;
                    width: 100%;
                    height: 100%;
                    background: rgba(216, 19, 36, 0.1);
                    border: 1px solid rgba(216, 19, 36, 0.3);
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    backdrop-filter: blur(5px);
                }
                .seal-icon { font-size: 3rem; color: #D81324; filter: drop-shadow(0 0 15px rgba(216,19,36,0.3)); }

                @keyframes pulse-glow {
                    0%, 100% { transform: scale(1); opacity: 0.5; }
                    50% { transform: scale(1.15); opacity: 0.8; }
                }

                /* Header Typography */
                .header-primary {
                    font-family: 'Montserrat', sans-serif;
                    font-weight: 900;
                    font-size: 3.5rem;
                    letter-spacing: -1.5px;
                    margin-bottom: 20px;
                }
                .header-secondary {
                    font-size: 1.25rem;
                    max-width: 650px;
                    margin: 0 auto;
                    color: rgba(255, 255, 255, 0.75);
                    line-height: 1.6;
                    font-weight: 400;
                }

                /* Content Area */
                .content-container {
                    flex: 1;
                    max-width: 1000px;
                    margin: -80px auto 100px;
                    padding: 0 20px;
                    position: relative;
                    z-index: 10;
                }
                .terms-showcase {
                    background: white;
                    border-radius: 32px;
                    padding: 60px;
                    box-shadow: 0 40px 100px rgba(11, 33, 84, 0.08);
                    position: relative;
                    overflow: hidden;
                }
                .grid-overlay {
                    position: absolute;
                    top: 0; right: 0;
                    width: 250px; height: 250px;
                    background: radial-gradient(circle at top right, rgba(216,19,36,0.03), transparent 70%);
                }

                /* Terms Grid */
                .terms-grid-premium {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 40px 60px;
                    margin-bottom: 60px;
                }
                .premium-card {
                    position: relative;
                    background: transparent;
                }
                .card-top {
                    display: flex;
                    align-items: center;
                    gap: 15px;
                    margin-bottom: 15px;
                }
                .card-icon-wrap {
                    width: 48px;
                    height: 48px;
                    background: #f1f5f9;
                    color: #0B2154;
                    border-radius: 12px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 1.4rem;
                    transition: all 0.3s;
                }
                .premium-card:hover .card-icon-wrap {
                    background: #D81324;
                    color: white;
                    transform: translateY(-3px) rotate(-5deg);
                }
                .card-top h3 {
                    font-family: 'Montserrat', sans-serif;
                    font-size: 1.25rem;
                    font-weight: 800;
                    color: #0B2154;
                    margin: 0;
                }
                .premium-card p {
                    font-size: 1.05rem;
                    color: #64748b;
                    line-height: 1.7;
                    margin: 0;
                }

                /* Doc Box */
                .official-document-view {
                    background: #f8fafc;
                    border: 1px solid #e2e8f0;
                    padding: 30px;
                    border-radius: 20px;
                    border-left: 5px solid #0B2154;
                }
                .doc-header {
                    font-weight: 800;
                    font-size: 0.85rem;
                    color: #0B2154;
                    letter-spacing: 1px;
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    margin-bottom: 15px;
                }
                .doc-body {
                    font-size: 0.95rem;
                    color: #475569;
                    line-height: 1.8;
                    font-style: italic;
                }

                /* Footer Skills */
                .action-footer {
                    margin-top: 50px;
                    text-align: center;
                }
                .agreement-interaction {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    gap: 30px;
                }

                /* Advanced Checkbox */
                .custom-checkbox-premium {
                    display: flex;
                    align-items: center;
                    gap: 15px;
                    padding: 12px 24px;
                    background: white;
                    border-radius: 100px;
                    border: 1px solid #e2e8f0;
                    cursor: pointer;
                    transition: all 0.3s;
                }
                .custom-checkbox-premium:hover { border-color: #cbd5e1; background: #fdfdfd; }
                .custom-checkbox-premium.checked {
                    border-color: #0B2154;
                    background: #f0f7ff;
                    box-shadow: 0 4px 15px rgba(11, 33, 84, 0.08);
                }
                .check-box-ui {
                    position: relative;
                    width: 26px;
                    height: 26px;
                }
                .check-box-ui input { position: absolute; opacity: 0; width: 0; height: 0; pointer-events: none; }
                .inner-check {
                    width: 100%;
                    height: 100%;
                    border: 2px solid #cbd5e1;
                    border-radius: 8px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: white;
                    transition: all 0.2s;
                }
                .custom-checkbox-premium.checked .inner-check {
                    background: #0B2154;
                    border-color: #0B2154;
                }
                .label-text { font-size: 1rem; color: #475569; }
                .label-text strong { color: #0B2154; font-weight: 700; }

                /* Premium Button */
                .btn-premium-continue {
                    background: #e2e8f0;
                    color: white;
                    border: none;
                    padding: 18px 50px;
                    border-radius: 100px;
                    font-size: 1.15rem;
                    font-weight: 800;
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    cursor: not-allowed;
                    transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
                    font-family: 'Montserrat', sans-serif;
                }
                .btn-premium-continue.active {
                    background: linear-gradient(135deg, #D81324 0%, #b0101d 100%);
                    box-shadow: 0 10px 40px rgba(216, 19, 36, 0.3);
                    cursor: pointer;
                }
                .btn-premium-continue.active:hover {
                    transform: translateY(-5px) scale(1.02);
                    box-shadow: 0 15px 50px rgba(216, 19, 36, 0.4);
                }
                .arrow-pulse { transition: transform 0.3s; }
                .btn-premium-continue.active:hover .arrow-pulse { transform: translateX(5px); }

                .portal-footer {
                    margin-top: 40px;
                    font-size: 0.75rem;
                    color: #94a3b8;
                    letter-spacing: 2px;
                    font-weight: 700;
                }

                @media (max-width: 768px) {
                    .header-primary { font-size: 2.5rem; }
                    .terms-grid-premium { grid-template-columns: 1fr; gap: 30px; }
                    .content-container { margin-top: -60px; }
                    .terms-showcase { padding: 40px 30px; }
                    .hero-section { padding: 80px 0 120px; }
                }
                `}} />
        </div>
    );
};

export default ProviderTerms;
