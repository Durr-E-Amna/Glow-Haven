import { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';
import { Lock, ArrowRight } from 'lucide-react';

import Navbar           from './components/layout/Navbar';
import Footer           from './components/layout/Footer';
import AnnouncementBar  from './components/layout/AnnouncementBar';
import AuthModal        from './components/common/AuthModal';

import HomePage         from './pages/HomePage';
import AboutPage        from './pages/AboutPage';
import ServicesPage     from './pages/ServicesPage';
import ShopPage         from './pages/ShopPage';
import MembershipPage   from './pages/MembershipPage';
import ContactPage      from './pages/ContactPage';
import BookingPage      from './pages/BookingPage';
import CartPage         from './pages/CartPage';
import CheckoutPage     from './pages/CheckoutPage';
import PaymentSuccessPage from './pages/PaymentSuccessPage';
import DashboardPage    from './pages/DashboardPage';
import AdminPage        from './pages/AdminPage';
import StaffDashboardPage from './pages/StaffDashboardPage';
import NotFoundPage     from './pages/NotFoundPage';

const stripe = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || '');

// Scrolls to top on every route change
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

// Shown instead of silently redirecting to "/" when a protected route is accessed without auth
function AuthRequired({ returnTo }) {
  const [authOpen, setAuthOpen] = useState(true);
  const navigate = useNavigate();

  const handleClose = () => {
    setAuthOpen(false);
    navigate('/', { replace: true });
  };

  return (
    <>
      <div className="min-h-[60vh] bg-cream flex items-center justify-center">
        <div className="text-center p-8">
          <div className="w-16 h-16 rounded-full bg-sage-mist flex items-center justify-center mx-auto mb-4">
            <Lock size={24} className="text-sage" />
          </div>
          <h2 className="font-display text-2xl font-semibold text-text-dark mb-2">Sign In Required</h2>
          <p className="font-sans text-sm text-text-soft mb-6">Please sign in to your account to continue.</p>
          <button onClick={() => setAuthOpen(true)} className="btn-sage">
            Sign In <ArrowRight size={14} />
          </button>
        </div>
      </div>
      <AuthModal
        isOpen={authOpen}
        onClose={handleClose}
        onSuccess={() => navigate(returnTo, { replace: true })}
        message="Please sign in to continue"
      />
    </>
  );
}

// Customer-only route: must be logged in AND role must be 'customer'
const CustomerRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-cream">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 rounded-full border-2 border-rose/30 border-t-rose animate-spin" />
        <p className="font-sans text-xs text-text-soft tracking-widest uppercase">Loading</p>
      </div>
    </div>
  );

  if (!user) return <AuthRequired returnTo={location.pathname} />;
  if (user.role === 'admin') return <Navigate to="/admin" replace />;
  if (user.role === 'staff') return <Navigate to="/staff" replace />;
  return children;
};

const ProtectedRoute = ({ children, adminOnly = false, staffOnly = false }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-cream">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 rounded-full border-2 border-rose/30 border-t-rose animate-spin" />
        <p className="font-sans text-xs text-text-soft tracking-widest uppercase">Loading</p>
      </div>
    </div>
  );

  if (!user) return <AuthRequired returnTo={location.pathname} />;
  if (adminOnly && user.role !== 'admin') return <Navigate to="/dashboard" replace />;
  if (staffOnly && user.role !== 'staff') return <Navigate to="/dashboard" replace />;
  return children;
};

const AppContent = () => (
  <div className="min-h-screen flex flex-col bg-cream">
    <ScrollToTop />
    <AnnouncementBar />
    <Navbar />
    <main className="flex-1">
      <Routes>
        <Route path="/"           element={<HomePage />} />
        <Route path="/about"      element={<AboutPage />} />
        <Route path="/services"   element={<ServicesPage />} />
        <Route path="/shop"       element={<ShopPage />} />
        <Route path="/membership" element={<MembershipPage />} />
        <Route path="/contact"    element={<ContactPage />} />
        <Route path="/book/:serviceId" element={<CustomerRoute><BookingPage /></CustomerRoute>} />
        <Route path="/cart"       element={<CartPage />} />
        <Route path="/checkout"   element={<CustomerRoute><CheckoutPage /></CustomerRoute>} />
        <Route path="/payment-success" element={<CustomerRoute><PaymentSuccessPage /></CustomerRoute>} />
        <Route path="/dashboard"  element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
        <Route path="/admin"      element={<ProtectedRoute adminOnly><AdminPage /></ProtectedRoute>} />
        <Route path="/staff"      element={<ProtectedRoute staffOnly><StaffDashboardPage /></ProtectedRoute>} />
        <Route path="*"           element={<NotFoundPage />} />
      </Routes>
    </main>
    <Footer />
  </div>
);

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Elements
          stripe={stripe}
          options={{ appearance: { theme: 'stripe', variables: { colorPrimary: '#3D5A47', borderRadius: '12px', fontFamily: '"DM Sans",sans-serif' } } }}
        >
          <AppContent />
        </Elements>
      </CartProvider>
    </AuthProvider>
  );
}
