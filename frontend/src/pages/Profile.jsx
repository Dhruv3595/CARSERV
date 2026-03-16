import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axiosInstance';
import toast from 'react-hot-toast';
import { FaUser, FaLock, FaKey, FaShieldAlt, FaEdit, FaTimes, FaSave, FaEye, FaEyeSlash, FaCarSide } from 'react-icons/fa';

const Profile = () => {
    const { user } = useAuth();
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);

    // Password visibility state
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    // Profile Edit State
    const [editMode, setEditMode] = useState(false);
    const [profileForm, setProfileForm] = useState({
        fname: user?.name?.split(' ')[0] || '',
        lname: user?.name?.split(' ').slice(1).join(' ') || '',
        email: user?.email || '',
        city: user?.city !== 'N/A' ? user?.city : '',
        mobile: user?.mobile !== 'N/A' ? user?.mobile : '',
        name: user?.name || '',
        phone: user?.mobile !== 'N/A' ? user?.mobile : '',
        address: user?.address || '',
    });

    const getRoleName = (role) => {
        if (role === 1) return 'Customer';
        if (role === 2) return 'Administrator';
        if (role === 3) return 'Service Provider';
        return 'User';
    };

    const handleProfileUpdate = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await api.put('/auth/profile', profileForm);
            toast.success(res.data.message);

            const updatedUser = { ...user, ...res.data.user };
            localStorage.setItem('user', JSON.stringify(updatedUser));
            window.location.reload();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to update profile');
        } finally {
            setLoading(false);
        }
    };

    const handlePasswordChange = async (e) => {
        e.preventDefault();

        if (newPassword !== confirmPassword) {
            return toast.error('New passwords do not match!');
        }
        if (newPassword.length < 6) {
            return toast.error('New password must be at least 6 characters long.');
        }

        setLoading(true);
        try {
            await api.post('/auth/change-password', {
                currentPassword,
                newPassword
            });
            toast.success('Password updated successfully!');
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to update password');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="page-container profile-page">
            <div className="page-header">
                <div className="container text-center">
                    <div className="brand-badge-header mb-3">
                        <FaCarSide className="brand-icon-profile" />
                        <span className="brand-name-profile">Car<span className="text-primary">Serv</span></span>
                    </div>
                    <h1 className="fw-bold text-white">My Profile</h1>
                    <p className="text-white-50">Manage your account settings and security</p>
                </div>
            </div>

            <div className="container profile-container">
                <div className="profile-grid">

                    {/* User Info Card */}
                    <div className="profile-card">
                        <div className="profile-card-header">
                            <h3 className="profile-card-title">
                                <FaUser className="icon-primary" /> Profile Details
                            </h3>
                            <button
                                className={`btn btn-sm ${editMode ? 'btn-outline' : 'btn-outline-primary'}`}
                                onClick={() => setEditMode(!editMode)}
                            >
                                {editMode ? <><FaTimes /> Cancel</> : <><FaEdit /> Edit</>}
                            </button>
                        </div>

                        <div className="profile-card-body">
                            {!editMode ? (
                                <div className="profile-view">
                                    <div className="avatar-section">
                                        <div className="avatar-circle-large">
                                            {user?.name?.charAt(0).toUpperCase()}
                                        </div>
                                        <div className="avatar-info">
                                            <h4 className="avatar-name">{user?.name}</h4>
                                            <span className="role-tag">{getRoleName(user?.role)}</span>
                                        </div>
                                    </div>

                                    <div className="info-group">
                                        <span className="info-label">Email Address</span>
                                        <p className="info-value">{user?.email}</p>
                                    </div>

                                    {(user?.city && user?.city !== 'N/A') && (
                                        <div className="info-group">
                                            <span className="info-label">City</span>
                                            <p className="info-value text-capitalize">{user.city}</p>
                                        </div>
                                    )}

                                    {/* Mobile/Phone */}
                                    {(user?.mobile && user?.mobile !== 'N/A') ? (
                                        <div className="info-group">
                                            <span className="info-label">Mobile Number</span>
                                            <p className="info-value">{user.mobile}</p>
                                        </div>
                                    ) : (user?.phone && user?.phone !== 'N/A') ? (
                                        <div className="info-group">
                                            <span className="info-label">Phone Number</span>
                                            <p className="info-value">{user.phone}</p>
                                        </div>
                                    ) : null}
                                </div>
                            ) : (
                                <form onSubmit={handleProfileUpdate} className="profile-form">
                                    {user?.role === 3 ? (
                                        <>
                                            <div className="form-group">
                                                <label>Business Name</label>
                                                <input type="text" value={profileForm.name} onChange={e => setProfileForm({ ...profileForm, name: e.target.value })} required />
                                            </div>
                                            <div className="form-group">
                                                <label>Email Address</label>
                                                <input type="email" value={profileForm.email} onChange={e => setProfileForm({ ...profileForm, email: e.target.value })} required />
                                            </div>
                                            <div className="form-group">
                                                <label>Phone</label>
                                                <input type="text" value={profileForm.phone} onChange={e => setProfileForm({ ...profileForm, phone: e.target.value })} />
                                            </div>
                                            <div className="form-group">
                                                <label>Address</label>
                                                <input type="text" value={profileForm.address} onChange={e => setProfileForm({ ...profileForm, address: e.target.value })} />
                                            </div>
                                        </>
                                    ) : (
                                        <>
                                            <div className="form-row">
                                                <div className="form-group">
                                                    <label>First Name</label>
                                                    <input type="text" value={profileForm.fname} onChange={e => setProfileForm({ ...profileForm, fname: e.target.value })} required />
                                                </div>
                                                <div className="form-group">
                                                    <label>Last Name</label>
                                                    <input type="text" value={profileForm.lname} onChange={e => setProfileForm({ ...profileForm, lname: e.target.value })} required />
                                                </div>
                                            </div>
                                            <div className="form-group">
                                                <label>Email Address</label>
                                                <input type="email" value={profileForm.email} onChange={e => setProfileForm({ ...profileForm, email: e.target.value })} required />
                                            </div>
                                            <div className="form-group">
                                                <label>City</label>
                                                <input type="text" value={profileForm.city} onChange={e => setProfileForm({ ...profileForm, city: e.target.value })} />
                                            </div>
                                            <div className="form-group">
                                                <label>Mobile</label>
                                                <input type="text" value={profileForm.mobile} onChange={e => setProfileForm({ ...profileForm, mobile: e.target.value })} />
                                            </div>
                                        </>
                                    )}
                                    <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
                                        <FaSave /> {loading ? 'Saving...' : 'Save Profile'}
                                    </button>
                                </form>
                            )}
                        </div>
                    </div>

                    {/* Change Password Card */}
                    <div className="profile-card">
                        <div className="profile-card-header">
                            <h3 className="profile-card-title">
                                <FaShieldAlt className="icon-primary" /> Change Password
                            </h3>
                        </div>
                        <div className="profile-card-body">
                            <form onSubmit={handlePasswordChange} className="profile-form">
                                <div className="form-group">
                                    <label>Current Password</label>
                                    <div className="input-icon-wrapper">
                                        <FaLock className="input-icon" />
                                        <input
                                            type={showCurrentPassword ? "text" : "password"}
                                            placeholder="Enter current password"
                                            value={currentPassword}
                                            onChange={(e) => setCurrentPassword(e.target.value)}
                                            required
                                        />
                                        <button
                                            type="button"
                                            className="password-toggle-btn"
                                            onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                                        >
                                            {showCurrentPassword ? <FaEyeSlash /> : <FaEye />}
                                        </button>
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label>New Password</label>
                                    <div className="input-icon-wrapper">
                                        <FaKey className="input-icon" />
                                        <input
                                            type={showNewPassword ? "text" : "password"}
                                            placeholder="Enter new password"
                                            value={newPassword}
                                            onChange={(e) => setNewPassword(e.target.value)}
                                            required
                                        />
                                        <button
                                            type="button"
                                            className="password-toggle-btn"
                                            onClick={() => setShowNewPassword(!showNewPassword)}
                                        >
                                            {showNewPassword ? <FaEyeSlash /> : <FaEye />}
                                        </button>
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label>Confirm New Password</label>
                                    <div className="input-icon-wrapper">
                                        <FaKey className="input-icon" />
                                        <input
                                            type={showConfirmPassword ? "text" : "password"}
                                            placeholder="Confirm new password"
                                            value={confirmPassword}
                                            onChange={(e) => setConfirmPassword(e.target.value)}
                                            required
                                        />
                                        <button
                                            type="button"
                                            className="password-toggle-btn"
                                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        >
                                            {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                                        </button>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    className="btn btn-primary btn-full"
                                    disabled={loading || !currentPassword || !newPassword || !confirmPassword}
                                >
                                    {loading ? 'Updating Password...' : 'Update Password'}
                                </button>
                            </form>
                        </div>
                    </div>

                </div>
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
                .profile-page {
                    background: #f8f9fc;
                    min-height: calc(100vh - 75px);
                    padding-bottom: 60px;
                }
                .profile-container {
                    max-width: 900px;
                    margin: 0 auto;
                    margin-top: 20px;
                    position: relative;
                    z-index: 10;
                }
                .profile-grid {
                    display: grid;
                    grid-template-columns: 1fr;
                    gap: 30px;
                }
                @media (min-width: 768px) {
                    .profile-grid { grid-template-columns: 1fr 1fr; }
                }
                .profile-card {
                    background: #ffffff;
                    border-radius: 12px;
                    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
                    overflow: hidden;
                    border: 1px solid #f0f0f0;
                }
                .profile-card-header {
                    padding: 24px;
                    border-bottom: 1px solid #f2f2f2;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    background: #ffffff;
                }
                .profile-card-title {
                    margin: 0;
                    font-size: 1.25rem;
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    color: var(--secondary);
                }
                .icon-primary {
                    color: var(--primary);
                }
                .profile-card-body {
                    padding: 30px 24px;
                }
                
                /* View Mode */
                .avatar-section {
                    display: flex;
                    align-items: center;
                    gap: 20px;
                    margin-bottom: 30px;
                }
                .avatar-circle-large {
                    width: 72px;
                    height: 72px;
                    background: linear-gradient(135deg, var(--primary), #a30e1b);
                    color: white;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 28px;
                    font-weight: 700;
                    box-shadow: 0 4px 10px rgba(216, 19, 36, 0.3);
                }
                .avatar-name {
                    margin: 0 0 8px 0;
                    font-size: 1.3rem;
                    color: var(--secondary);
                }
                .role-tag {
                    display: inline-block;
                    background: rgba(11, 33, 84, 0.1);
                    color: var(--secondary);
                    padding: 4px 12px;
                    border-radius: 20px;
                    font-size: 12px;
                    font-weight: 600;
                    letter-spacing: 0.5px;
                    text-transform: uppercase;
                }
                .info-group {
                    margin-bottom: 20px;
                }
                .info-group:last-child {
                    margin-bottom: 0;
                }
                .info-label {
                    display: block;
                    font-size: 13px;
                    font-weight: 600;
                    color: #888;
                    margin-bottom: 6px;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                }
                .info-value {
                    margin: 0;
                    font-size: 16px;
                    color: var(--text);
                    font-weight: 500;
                }
                .text-capitalize {
                    text-transform: capitalize;
                }
                
                /* Form Mode */
                .profile-form .form-group {
                    margin-bottom: 20px;
                }
                .profile-form .form-row {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 16px;
                }
                .profile-form label {
                    display: block;
                    font-size: 14px;
                    font-weight: 600;
                    color: var(--secondary);
                    margin-bottom: 8px;
                }
                .profile-form input {
                    width: 100%;
                    padding: 12px 16px;
                    border: 1px solid #e1e1e1;
                    border-radius: 8px;
                    font-size: 15px;
                    color: var(--text);
                    transition: all 0.3s;
                    background: #fafafa;
                }
                .profile-form input:focus {
                    border-color: var(--primary);
                    background: #fff;
                    outline: none;
                    box-shadow: 0 0 0 3px rgba(216, 19, 36, 0.1);
                }
                .input-icon-wrapper {
                    position: relative;
                }
                .input-icon-wrapper .input-icon {
                    position: absolute;
                    left: 16px;
                    top: 50%;
                    transform: translateY(-50%);
                    color: #aaa;
                    font-size: 16px;
                }
                .input-icon-wrapper input {
                    padding-left: 44px;
                    padding-right: 44px;
                }
                .password-toggle-btn {
                    position: absolute;
                    right: 16px;
                    top: 50%;
                    transform: translateY(-50%);
                    background: none;
                    border: none;
                    color: #aaa;
                    cursor: pointer;
                    padding: 0;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 16px;
                }
                .password-toggle-btn:hover {
                    color: var(--primary);
                }
                .btn-outline {
                    border: 1px solid #e1e1e1;
                    color: var(--text);
                    background: white;
                }
                .btn-outline:hover {
                    background: #f8f9fc;
                    border-color: #d1d1d1;
                    color: var(--secondary);
                }
                
                .brand-badge-header {
                    display: inline-flex;
                    align-items: center;
                    gap: 10px;
                    background: rgba(255, 255, 255, 0.1);
                    padding: 8px 20px;
                    border-radius: 50px;
                    backdrop-filter: blur(5px);
                    border: 1px solid rgba(255, 255, 255, 0.2);
                    margin-bottom: 20px;
                }
                .brand-icon-profile {
                    color: white;
                    font-size: 24px;
                }
                .brand-name-profile {
                    color: white;
                    font-size: 1.2rem;
                    font-weight: 800;
                    letter-spacing: 1px;
                    text-transform: uppercase;
                }
                .text-white-50 {
                    color: rgba(255, 255, 255, 0.7) !important;
                }
                
            `}} />
        </div>
    );
};

export default Profile;
