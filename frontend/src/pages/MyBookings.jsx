import { useState, useEffect } from 'react';
import api from '../api/axiosInstance';
import { FaCar, FaCalendar, FaStar } from 'react-icons/fa';
import toast from 'react-hot-toast';

const statusConfig = {
    0: { label: 'Pending', class: 'status-pending' },
    1: { label: 'Confirmed', class: 'status-confirmed' },
    2: { label: 'Cancelled', class: 'status-cancelled' },
};

const MyBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [selectedBooking, setSelectedBooking] = useState(null);
    const [rating, setRating] = useState(5);
    const [message, setMessage] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const fetchBookings = () => {
        setLoading(true);
        api.get('/bookings/my')
            .then(r => setBookings(r.data))
            .catch(() => { })
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        fetchBookings();
    }, []);

    const handleOpenFeedback = (booking) => {
        setSelectedBooking(booking);
        setRating(5);
        setMessage('');
        setShowModal(true);
    };

    const handleSubmitFeedback = async () => {
        if (!message.trim()) return toast.error('Please write a comment');
        setSubmitting(true);
        try {
            await api.post('/feedback', {
                provider_id: selectedBooking.provider_id,
                rating,
                message,
                subject: `Feedback for ${selectedBooking.service_name}`
            });
            toast.success('Thank you for your feedback!');
            setShowModal(false);
        } catch (error) {
            toast.error('Failed to submit feedback');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="page-container">
            <div className="page-header">
                <div className="container">
                    <h1>My Bookings</h1>
                    <p>Track all your car wash appointments</p>
                </div>
            </div>
            <div className="container">
                {loading ? <div className="loading-text">Loading bookings...</div> : (
                    bookings.length === 0 ? (
                        <div className="empty-state">
                            <FaCalendar />
                            <p>No bookings yet. <a href="/providers">Book your first wash!</a></p>
                        </div>
                    ) : (
                        <div className="bookings-grid">
                            {bookings.map(b => (
                                <div className="booking-card" key={b.id}>
                                    <div className="booking-card-header">
                                        <span className="booking-id">#{b.id}</span>
                                        <span className={`status-badge ${statusConfig[b.status]?.class}`}>
                                            {statusConfig[b.status]?.label}
                                        </span>
                                    </div>
                                    <div className="booking-card-body">
                                        <div className="booking-row"><FaCar /><span>{b.vehicle_name}</span></div>
                                        <div className="booking-row">🛠<span>{b.service_name}</span></div>
                                        <div className="booking-row">🏪<span>{b.provider_name}</span></div>
                                        <div className="booking-row"><FaCalendar /><span>{new Date(b.schedule).toLocaleString('en-IN')}</span></div>
                                    </div>
                                    <div className="booking-card-footer">
                                        <span className="booking-price">₹ {b.total_amount}</span>
                                        {b.status === 1 && (
                                            <button 
                                                className="btn-feedback"
                                                onClick={() => handleOpenFeedback(b)}
                                            >
                                                Give Feedback
                                            </button>
                                        )}
                                        <span className="booking-date">Booked: {new Date(b.created_at).toLocaleDateString('en-IN')}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )
                )}
            </div>

            {/* Feedback Modal */}
            {showModal && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h2>Share Your Experience</h2>
                            <button className="close-btn" onClick={() => setShowModal(false)}>&times;</button>
                        </div>
                        <div className="feedback-card-inner">
                            <p style={{ color: '#64748b', marginBottom: '10px', fontSize: '0.95rem' }}>
                                How was your service with <strong>{selectedBooking?.provider_name}</strong>?
                            </p>
                            
                            <div className="rating-select">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                        key={star}
                                        className={`star-btn ${star <= rating ? 'active' : ''}`}
                                        onClick={() => setRating(star)}
                                    >
                                        <FaStar />
                                    </button>
                                ))}
                            </div>

                            <textarea
                                className="feedback-textarea"
                                placeholder="Tell us about the service quality..."
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                            />

                            <button 
                                className="btn-submit-feedback" 
                                onClick={handleSubmitFeedback}
                                disabled={submitting}
                            >
                                {submitting ? 'Submitting...' : 'Submit Feedback'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MyBookings;
