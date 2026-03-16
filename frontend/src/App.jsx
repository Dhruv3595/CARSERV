import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import { ProtectedRoute } from './components/ProtectedRoute';

// Public pages
import Home from './pages/Home';
import Login from './pages/Login';
import ProviderLogin from './pages/ProviderLogin';
import ProviderRegister from './pages/ProviderRegister';
import ProviderTerms from './pages/ProviderTerms';
import AdminLogin from './pages/AdminLogin';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import Providers from './pages/Providers';
import Feedback from './pages/Feedback';
import About from './pages/About';
import Services from './pages/Services';
import Profile from './pages/Profile';

// User pages
import Booking from './pages/Booking';
import MyBookings from './pages/MyBookings';

// Admin pages
import {
  AdminDashboard, AdminBookings, AdminServices, AdminVehicles, AdminProviders, AdminUsers, AdminFeedback
} from './pages/admin/AdminPages';

// Provider pages
import { ProviderDashboard, ProviderBookings, ProviderServices, ProviderPricesPage, ProviderReviews } from './pages/provider/ProviderPages';

const AppRoutes = () => {
  const { user } = useAuth();

  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<><Navbar /><Home /><Footer /></>} />
      <Route path="/about" element={<><Navbar /><About /><Footer /></>} />
      <Route path="/services" element={<><Navbar /><Services /><Footer /></>} />
      <Route path="/providers" element={<><Navbar /><Providers /><Footer /></>} />
      <Route path="/feedback" element={<><Navbar /><Feedback /><Footer /></>} />
      <Route path="/login" element={user ? <Navigate to={user.role === 2 ? '/admin' : user.role === 3 ? '/provider' : '/'} /> : <><Navbar /><Login /></>} />
      <Route path="/provider-login" element={user ? <Navigate to={user.role === 3 ? '/provider' : '/'} /> : <><Navbar /><ProviderLogin /></>} />
      <Route path="/provider-register" element={user ? <Navigate to={user.role === 3 ? '/provider' : '/'} /> : <><Navbar /><ProviderRegister /></>} />
      <Route path="/provider-terms" element={user ? <Navigate to={user.role === 3 ? '/provider' : '/'} /> : <><Navbar /><ProviderTerms /><Footer /></>} />
      <Route path="/admin-login" element={user ? <Navigate to={user.role === 2 ? '/admin' : '/'} /> : <><Navbar /><AdminLogin /></>} />
      <Route path="/register" element={user ? <Navigate to="/" /> : <><Navbar /><Register /></>} />
      <Route path="/forgot-password" element={<><Navbar /><ForgotPassword /></>} />

      {/* User */}
      <Route path="/booking/:providerId" element={<ProtectedRoute roles={[1]}><Navbar /><Booking /></ProtectedRoute>} />
      <Route path="/my-bookings" element={<ProtectedRoute roles={[1]}><Navbar /><MyBookings /><Footer /></ProtectedRoute>} />

      {/* Admin */}
      <Route path="/admin" element={<ProtectedRoute roles={[2]}><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/bookings" element={<ProtectedRoute roles={[2]}><AdminBookings /></ProtectedRoute>} />
      <Route path="/admin/services" element={<ProtectedRoute roles={[2]}><AdminServices /></ProtectedRoute>} />
      <Route path="/admin/vehicles" element={<ProtectedRoute roles={[2]}><AdminVehicles /></ProtectedRoute>} />
      <Route path="/admin/providers" element={<ProtectedRoute roles={[2]}><AdminProviders /></ProtectedRoute>} />
      <Route path="/admin/users" element={<ProtectedRoute roles={[2]}><AdminUsers /></ProtectedRoute>} />
      <Route path="/admin/feedback" element={<ProtectedRoute roles={[2]}><AdminFeedback /></ProtectedRoute>} />

      {/* Provider */}
      <Route path="/provider" element={<ProtectedRoute roles={[3]}><ProviderDashboard /></ProtectedRoute>} />
      <Route path="/provider/bookings" element={<ProtectedRoute roles={[3]}><ProviderBookings /></ProtectedRoute>} />
      <Route path="/provider/services" element={<ProtectedRoute roles={[3]}><ProviderServices /></ProtectedRoute>} />
      <Route path="/provider/prices" element={<ProtectedRoute roles={[3]}><ProviderPricesPage /></ProtectedRoute>} />
      <Route path="/provider/reviews" element={<ProtectedRoute roles={[3]}><ProviderReviews /></ProtectedRoute>} />

      {/* 404 */}
      <Route path="/profile" element={<ProtectedRoute roles={[1, 2, 3]}><Navbar /><Profile /><Footer /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Toaster position="top-right" toastOptions={{
            style: { background: '#1e293b', color: '#e2e8f0', borderRadius: '12px', border: '1px solid #334155' },
            success: { iconTheme: { primary: '#22c55e', secondary: '#fff' } },
            error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
          }} />
          <AppRoutes />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
