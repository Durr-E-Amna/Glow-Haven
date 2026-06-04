import { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Search, User, ShoppingBag, Menu, X, ChevronDown, LogOut, LayoutDashboard, Shield } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import AuthModal from '../common/AuthModal';

const NAV = [
  { to: '/',           label: 'Home' },
  { to: '/about',      label: 'About Us' },
  { to: '/services',   label: 'Services' },
  { to: '/shop',       label: 'Shop' },
  { to: '/membership', label: 'Membership' },
  { to: '/contact',    label: 'Contact' },
];

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const { count } = useCart();
  const navigate  = useNavigate();

  const [scrolled,   setScrolled]   = useState(false);
  const [menuOpen,   setMenuOpen]   = useState(false);
  const [authOpen,   setAuthOpen]   = useState(false);
  const [authMode,   setAuthMode]   = useState('login');
  const [userDrop,   setUserDrop]   = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const openAuth = (mode) => { setAuthMode(mode); setAuthOpen(true); setMenuOpen(false); };
  const handleLogout = () => { logout(); setUserDrop(false); navigate('/'); };

  return (
    <>
      {/* ── AnnouncementBar is rendered by App.jsx above this ── */}
      {/* ── Do NOT add another announcement bar here ────────── */}

      <nav
        style={{
          position: 'sticky', top: 0, zIndex: 50,
          background: scrolled ? 'rgba(246, 253, 246, 0.97)' : 'rgba(246, 253, 246, 0.92)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderBottom: '1px solid rgba(231,218,208,0.65)',
          boxShadow: scrolled ? '0 2px 20px rgba(60,45,30,0.08)' : 'none',
          transition: 'all 0.3s ease',
        }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, height: 76 }}>

          {/* ── LOGO: actual uploaded PNG, black removed by mix-blend-mode ── */}
          <Link to="/" style={{ textDecoration: 'none', flexShrink: 0, display: 'flex', alignItems: 'center', overflow: 'visible' }}>
            <img
              src="/assets/decor/lotus-logo.png"
              alt="GlowHaven"
              style={{
                height: 70,
                width: 'auto',
                display: 'block',
                margin: 0,
                mixBlendMode: 'multiply',
                filter: 'contrast(1.1) saturate(1.12)',
              }}
            />
          </Link>

          {/* Desktop nav links */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }} className="hidden lg:flex">
            {NAV.map(({ to, label }) => (
              <NavLink key={to} to={to}
                style={{ textDecoration: 'none', position: 'relative', padding: '8px 14px', borderRadius: 8, fontFamily: "'DM Sans',sans-serif", fontSize: 13, transition: 'all 0.2s' }}
                className={({ isActive }) => isActive ? '' : ''}
              >
                {({ isActive }) => (
                  <>
                    <span style={{ color: isActive ? '#C4845A' : '#5A5A4A', fontWeight: isActive ? 600 : 400 }}>
                      {label}
                    </span>
                    {isActive && (
                      <span style={{ position: 'absolute', bottom: 2, left: '50%', transform: 'translateX(-50%)', width: 20, height: 2, background: '#C8A96A', borderRadius: 99, display: 'block' }} />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </div>

          {/* Right actions */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {/* Search */}
            <button onClick={() => setSearchOpen(!searchOpen)}
              style={{ width: 36, height: 36, borderRadius: '50%', border: 'none', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#7A6E68', transition: 'all 0.2s' }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(143,175,143,0.18)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
              <Search size={18} />
            </button>

            {/* User */}
            {user ? (
              <div style={{ position: 'relative' }}>
                <button onClick={() => setUserDrop(!userDrop)}
                  style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', borderRadius: 999, border: '1px solid #EDD5C8', background: 'rgba(255,255,255,0.6)', cursor: 'pointer', transition: 'all 0.2s' }}>
                  <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#31483A', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 600 }}>
                    {user.firstName?.charAt(0)}
                  </div>
                  <span className="hidden sm:block" style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 12, color: '#5A5A4A', maxWidth: 80, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.firstName}</span>
                  <ChevronDown size={12} style={{ color: '#7A6E68', transition: 'transform 0.2s', transform: userDrop ? 'rotate(180deg)' : 'none' }} />
                </button>
                {userDrop && (
                  <div style={{ position: 'absolute', right: 0, top: 'calc(100% + 10px)', width: 210, background: 'rgba(253,250,246,0.97)', border: '1px solid #E7DAD0', borderRadius: 16, boxShadow: '0 18px 45px rgba(49,72,58,0.14)', zIndex: 100, padding: 8 }}>
                    <div style={{ padding: '8px 12px', borderBottom: '1px solid #E7DAD0', marginBottom: 6 }}>
                      <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 11, color: '#7A6E68' }}>{user.email}</p>
                      <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 11, fontWeight: 600, color: '#31483A', textTransform: 'capitalize', marginTop: 2 }}>{user.role}</p>
                    </div>
                    {isAdmin ? (
                      <Link to="/admin" onClick={() => setUserDrop(false)}
                        style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px', textDecoration: 'none', color: '#5A5A4A', fontFamily: "'DM Sans',sans-serif", fontSize: 13, borderRadius: 10 }}
                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(143,175,143,0.2)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                        <Shield size={14} style={{ color: '#31483A' }} /> Admin Panel
                      </Link>
                    ) : (
                      <Link to="/dashboard" onClick={() => setUserDrop(false)}
                        style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px', textDecoration: 'none', color: '#5A5A4A', fontFamily: "'DM Sans',sans-serif", fontSize: 13, borderRadius: 10 }}
                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(143,175,143,0.2)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                        <LayoutDashboard size={14} style={{ color: '#31483A' }} /> My Dashboard
                      </Link>
                    )}
                    <button onClick={handleLogout}
                      style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px', color: '#D76F6F', fontFamily: "'DM Sans',sans-serif", fontSize: 13, background: 'transparent', border: 'none', borderRadius: 10, cursor: 'pointer', textAlign: 'left' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(215,111,111,0.08)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <LogOut size={14} /> Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button onClick={() => openAuth('login')}
                style={{ width: 36, height: 36, borderRadius: '50%', border: 'none', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#7A6E68', transition: 'all 0.2s' }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(143,175,143,0.18)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                <User size={18} />
              </button>
            )}

          <div>
            <h4 style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 10, fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', marginBottom: 14 }}>
              Help & Support
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 7 }}>
              {['FAQs','Booking Policy','Cancellation Policy','Shipping & Delivery','Returns & Refunds','Privacy Policy'].map(item => (
                <li key={item}>
                  <a href="#"
                    style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 12, color: 'rgba(255,255,255,0.68)', textDecoration: 'none', transition: 'color 0.2s' }}
                    onMouseEnter={e => e.target.style.color = '#EDD9A3'}
                    onMouseLeave={e => e.target.style.color = 'rgba(255,255,255,0.68)'}>
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>

            
            {/* Cart */}
            <Link to="/cart"
              style={{ position: 'relative', width: 36, height: 36, borderRadius: '50%', background: 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#7A6E68', textDecoration: 'none', transition: 'all 0.2s' }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(143,175,143,0.18)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
              <ShoppingBag size={18} />
              {count > 0 && (
                <span style={{ position: 'absolute', top: -2, right: -2, width: 16, height: 16, background: '#D76F6F', color: '#fff', fontSize: 9, fontWeight: 700, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {count}
                </span>
              )}
            </Link>

            {/* Book Now CTA */}
            <button
              onClick={() => user ? navigate('/services') : openAuth('register')}
              className="hidden sm:flex"
              style={{ alignItems: 'center', gap: 8, padding: '10px 22px', borderRadius: 999, background: '#31483A', color: '#fff', fontFamily: "'DM Sans',sans-serif", fontSize: 13, fontWeight: 600, border: 'none', cursor: 'pointer', transition: 'all 0.3s' }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 8px 22px rgba(49,72,58,0.25)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = ''; }}>
              Book Now
            </button>

            {/* Mobile hamburger */}
            <button className="lg:hidden"
              style={{ width: 36, height: 36, borderRadius: '50%', border: 'none', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#7A6E68' }}
              onClick={() => setMenuOpen(!menuOpen)}>
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Search bar */}
        {searchOpen && (
          <div style={{ borderTop: '1px solid rgba(231,218,208,0.5)', padding: '12px 24px' }}>
            <div style={{ maxWidth: 480, margin: '0 auto', position: 'relative' }}>
              <Search size={15} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#7A6E68' }} />
              <input autoFocus placeholder="Search services, products…"
                style={{ width: '100%', paddingLeft: 40, paddingRight: 16, paddingTop: 10, paddingBottom: 10, background: '#F5EFE7', border: '1.5px solid #E7DAD0', borderRadius: 24, fontFamily: "'DM Sans',sans-serif", fontSize: 13, color: '#2E2925', outline: 'none', transition: 'all 0.2s' }}
                onFocus={e => e.target.style.borderColor = '#C8A96A'}
                onBlur={e => e.target.style.borderColor = '#E7DAD0'}
                onKeyDown={e => { if (e.key === 'Escape') setSearchOpen(false); }}
              />
            </div>
          </div>
        )}

        {/* Mobile menu */}
        {menuOpen && (
          <div style={{ borderTop: '1px solid rgba(231,218,208,0.5)', padding: '16px', background: 'rgba(253,250,246,0.98)', backdropFilter: 'blur(20px)' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {NAV.map(({ to, label }) => (
                <NavLink key={to} to={to} onClick={() => setMenuOpen(false)}
                  style={{ textDecoration: 'none', padding: '10px 16px', borderRadius: 12, fontFamily: "'DM Sans',sans-serif", fontSize: 14 }}
                  className={({ isActive }) => isActive ? '' : ''}
                >
                  {({ isActive }) => (
                    <span style={{ color: isActive ? '#C4845A' : '#5A5A4A', fontWeight: isActive ? 600 : 400 }}>{label}</span>
                  )}
                </NavLink>
              ))}
              <div style={{ borderTop: '1px solid #E7DAD0', marginTop: 8, paddingTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                {user ? (
                  <button onClick={() => { handleLogout(); setMenuOpen(false); }}
                    style={{ padding: '11px', borderRadius: 999, border: '1.5px solid #D76F6F', color: '#D76F6F', background: 'transparent', fontFamily: "'DM Sans',sans-serif", fontSize: 13, fontWeight: 500, cursor: 'pointer' }}>
                    Sign Out
                  </button>
                ) : (
                  <>
                    <button onClick={() => openAuth('login')}
                      style={{ padding: '11px', borderRadius: 999, border: '1.5px solid #31483A', color: '#31483A', background: 'transparent', fontFamily: "'DM Sans',sans-serif", fontSize: 13, fontWeight: 500, cursor: 'pointer' }}>
                      Sign In
                    </button>
                    <button onClick={() => openAuth('register')}
                      style={{ padding: '11px', borderRadius: 999, border: 'none', background: '#31483A', color: '#fff', fontFamily: "'DM Sans',sans-serif", fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
                      Create Account
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </nav>

      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} initialMode={authMode} />
    </>
  );
}
