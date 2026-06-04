import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Clock } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';

const InstagramIcon = () => (
  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
  </svg>
);
const FacebookIcon = () => (
  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
  </svg>
);
const YoutubeIcon = () => (
  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46A2.78 2.78 0 0 0 1.46 6.42 29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58 2.78 2.78 0 0 0 1.95 1.96C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.96A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z"/>
    <polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02"/>
  </svg>
);
const PinterestIcon = () => (
  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2C6.48 2 2 6.48 2 12c0 4.24 2.65 7.86 6.39 9.29-.09-.78-.17-1.98.04-2.83.18-.77 1.22-5.17 1.22-5.17s-.31-.62-.31-1.54c0-1.45.84-2.53 1.88-2.53.89 0 1.32.67 1.32 1.47 0 .9-.57 2.24-.87 3.49-.25 1.04.52 1.88 1.54 1.88 1.84 0 3.08-2.37 3.08-5.17 0-2.14-1.44-3.64-3.5-3.64-2.38 0-3.78 1.79-3.78 3.63 0 .72.28 1.49.62 1.91.07.08.08.15.06.24l-.23.95c-.04.15-.13.18-.29.11-1.08-.5-1.75-2.09-1.75-3.36 0-2.73 1.98-5.23 5.7-5.23 2.99 0 5.32 2.13 5.32 4.97 0 2.97-1.87 5.35-4.46 5.35-.87 0-1.69-.45-1.97-.99l-.54 2.01c-.19.74-.71 1.66-1.06 2.22.8.25 1.64.38 2.52.38 5.52 0 10-4.48 10-10S17.52 2 12 2z"/>
  </svg>
);

export default function Footer() {
  const [email, setEmail] = useState('');

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email) return;
    toast.success("You're on the list! Welcome to the GlowHaven circle ✨");
    setEmail('');
  };

  return (
    <footer style={{ background: 'linear-gradient(135deg, #3c644c 0%, #3F604B 100%)', color: 'rgba(255,255,255,0.78)', position: 'relative', overflow: 'hidden' }}>

      {/* Subtle leaf decorations in footer */}
      <img src="/assets/decor/leaf-small.png" alt=""
        style={{ position: 'absolute', right: 20, top: 20, width: 110, opacity: 0.10, filter: 'brightness(3)', mixBlendMode: 'screen', pointerEvents: 'none', transform: 'rotate(15deg)' }}
      />
      <img src="/assets/decor/leaf-small.png" alt=""
        style={{ position: 'absolute', left: 10, bottom: 40, width: 90, opacity: 0.08, filter: 'brightness(3)', mixBlendMode: 'screen', pointerEvents: 'none', transform: 'rotate(-20deg) scaleX(-1)' }}
      />

      {/* ── MAIN FOOTER GRID ─────────────────────────────── */}
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '52px 24px 38px', position: 'relative', zIndex: 2 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 0.8fr 1fr 1.2fr 1.3fr', gap: 40 }}
          className="grid-cols-1 md:grid-cols-2 lg:grid-cols-5">

          {/* Brand column */}
          <div>
            {/* Logo: on dark bg use 'screen' blend — black bg disappears, gold stays */}
            <div style={{ marginBottom: 16, lineHeight: 0 }}>
              <img
                src="/assets/decor/lotus-logo.png"
                alt="GlowHaven"
                style={{
                  width: 140,
                  height: 'auto',
                  display: 'block',
                  /* screen mode: black → transparent on dark background, gold stays */
                  mixBlendMode: 'screen',
                  filter: 'brightness(1.2) saturate(1.1)',
                }}
              />
            </div>
            <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 12, color: 'rgba(255,255,255,0.62)', lineHeight: 1.7, marginBottom: 18 }}>
              A luxury women-only spa and salon offering holistic beauty and wellness experiences that make you glow, inside and out.
            </p>
            <div style={{ display: 'flex', gap: 8 }}>
              {[
                { Icon: InstagramIcon }, { Icon: FacebookIcon },
                { Icon: YoutubeIcon },  { Icon: PinterestIcon },
              ].map(({ Icon }, i) => (
                <a key={i} href="#"
                  style={{ width: 30, height: 30, borderRadius: '50%', border: '1px solid rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.6)', textDecoration: 'none', transition: 'all 0.2s' }}
                  onMouseEnter={e => { e.currentTarget.style.color = '#fff'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.5)'; e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; }}
                  onMouseLeave={e => { e.currentTarget.style.color = 'rgba(255,255,255,0.6)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)'; e.currentTarget.style.background = 'transparent'; }}>
                  <Icon />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 10, fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', marginBottom: 14 }}>
              Quick Links
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 7 }}>
              {[['About Us','/about'],['Services','/services'],['Shop','/shop'],['Membership','/membership'],['Contact','/contact']].map(([label, to]) => (
                <li key={to}>
                  <Link to={to}
                    style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 12, color: 'rgba(255,255,255,0.68)', textDecoration: 'none', transition: 'color 0.2s' }}
                    onMouseEnter={e => e.target.style.color = '#EDD9A3'}
                    onMouseLeave={e => e.target.style.color = 'rgba(255,255,255,0.68)'}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Help & Support */}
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

          {/* Contact */}
          <div>
            <h4 style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 10, fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', marginBottom: 14 }}>
              Contact Us
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                { Icon: Phone,  text: '+91 98766 43210' },
                { Icon: Mail,   text: 'hello@glowhaven.com' },
                { Icon: Clock,  text: 'Mon – Sun: 9:00 AM – 8:00 PM' },
                { Icon: MapPin, text: 'GlowHaven Spa & Salon\nBandra, Mumbai – 400050' },
              ].map(({ Icon, text }, i) => (
                <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                  <Icon size={13} style={{ color: '#C8A96A', flexShrink: 0, marginTop: 2 }} />
                  <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 12, color: 'rgba(255,255,255,0.68)', lineHeight: 1.5, whiteSpace: 'pre-line' }}>{text}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 10, fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', marginBottom: 8 }}>
              Stay Connected
            </h4>
            <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 12, color: 'rgba(255,255,255,0.58)', lineHeight: 1.65, marginBottom: 14 }}>
              Subscribe for exclusive offers & beauty tips.
            </p>
            <form onSubmit={handleSubscribe} style={{ display: 'flex', gap: 8 }}>
              <input value={email} onChange={e => setEmail(e.target.value)} type="email"
                placeholder="Your email address"
                style={{ flex: 1, minWidth: 0, padding: '10px 12px', background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 10, color: '#fff', fontFamily: "'DM Sans',sans-serif", fontSize: 12, outline: 'none', transition: 'border 0.2s' }}
                onFocus={e => e.target.style.borderColor = 'rgba(200,169,106,0.6)'}
                onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.2)'}
              />
              <button type="submit"
                style={{ padding: '0 14px', background: '#D76F6F', color: '#fff', border: 'none', borderRadius: 10, fontFamily: "'DM Sans',sans-serif", fontSize: 12, fontWeight: 700, cursor: 'pointer', flexShrink: 0, transition: 'all 0.2s' }}
                onMouseEnter={e => e.target.style.background = '#C05A5A'}
                onMouseLeave={e => e.target.style.background = '#D76F6F'}>
                Subscribe
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div style={{ borderTop: '1px solid rgba(255,255,255,0.10)', position: 'relative', zIndex: 2 }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '14px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
          <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 11, color: 'rgba(255,255,255,0.38)' }}>
            © 2026 GlowHaven. All rights reserved.
          </p>
          <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 11, color: 'rgba(255,255,255,0.38)' }}>
            Designed with ♡ for women, by women.
          </p>
        </div>
      </div>
    </footer>
  );
}
