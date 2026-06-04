import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CalendarCheck, ShoppingBag, ArrowRight, Star, ChevronLeft, ChevronRight } from 'lucide-react';
import { api } from '../context/AuthContext';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import AuthModal from '../components/common/AuthModal';
import { MEMBERSHIP_PLANS, PRODUCT_IMAGES } from '../config/pricing';

/* ── Scroll-reveal ──────────────────────────────────────── */
function useReveal(threshold = 0.08) {
  const ref = useRef(null);
  const [vis, setVis] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setVis(true); obs.disconnect(); } },
      { threshold }
    );
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  return [ref, vis];
}

/* ── Data ────────────────────────────────────────────────── */
const SERVICES = [
  { label: 'Face Care',     desc: 'Facials, cleansing, brightening, anti-aging & acne treatments',  cat: 'face',   img: '/assets/services/face-care.png' },
  { label: 'Skin Care',     desc: 'Threading, facial wax, eyebrows, upper lips & blackhead care',    cat: 'skin',   img: '/assets/services/skin-care.png' },
  { label: 'Hair Styling',  desc: 'Cuts, color, treatments & styling',                               cat: 'hair',   img: '/assets/services/24_service_hair_styling.png' },
  { label: 'Nail Care',     desc: 'Manicures, pedicures & nail rituals',                             cat: 'nails',  img: '/assets/services/nail-care.png' },
  { label: 'Bridal Beauty', desc: 'Bridal packages for your most beautiful moments',                 cat: 'bridal', img: '/assets/services/19_service_bridal_beauty.png' },
  { label: 'Body Care',     desc: 'Waxing, massages, anti-stress sessions & body rituals',           cat: 'body',   img: '/assets/services/body-care.png' },
];

const PRODUCTS = [
  { name: 'GlowHaven Nourish Shampoo',     price: 1450, img: PRODUCT_IMAGES['GlowHaven Nourish Shampoo'] },
  { name: 'GlowHaven Nourish Conditioner', price: 1450, img: PRODUCT_IMAGES['GlowHaven Nourish Conditioner'] },
  { name: 'GlowHaven Radiance Cream',      price: 1950, img: PRODUCT_IMAGES['GlowHaven Radiance Cream'] },
  { name: 'GlowHaven Brightening Serum',   price: 2350, img: PRODUCT_IMAGES['GlowHaven Brightening Serum'] },
  { name: 'GlowHaven Body Lotion',         price: 1750, img: PRODUCT_IMAGES['GlowHaven Body Lotion'] },
  { name: 'GlowHaven Bath & Body Oil',     price: 1950, img: PRODUCT_IMAGES['GlowHaven Bath & Body Oil'] },
];

const MEMBERSHIPS = [
  { ...MEMBERSHIP_PLANS.blush, perks: MEMBERSHIP_PLANS.blush.perks.slice(0, 4) },
  { ...MEMBERSHIP_PLANS.glow,  perks: MEMBERSHIP_PLANS.glow.perks.slice(0, 5) },
  { ...MEMBERSHIP_PLANS.haven, perks: MEMBERSHIP_PLANS.haven.perks.slice(0, 5) },
];

const TESTIMONIALS = [
  { name: 'Anaya S.',    init: 'A', text: 'GlowHaven is my happy place! The ambiance, the staff, the treatments—everything is just exceptional.', rating: 5 },
  { name: 'Meera K.',    init: 'M', text: 'From facials to hair treatments, every service is done with so much care and expertise.', rating: 5 },
  { name: 'Priyanka T.', init: 'P', text: 'The products are amazing and the membership is totally worth it! I feel so pampered every time.', rating: 5 },
  { name: 'Sara R.',     init: 'S', text: 'My go-to for bridal prep. Iqra did my bridal makeup and I felt like a queen the entire day.', rating: 5 },
  { name: 'Nadia F.',    init: 'N', text: 'The Signature Ritual package is absolutely divine. Every visit feels like a serene mini-vacation.', rating: 5 },
];

/* ════════════════════════════════════════════════════════════ */
export default function HomePage() {
  const { user }      = useAuth();
  const { addToCart } = useCart();
  const navigate      = useNavigate();
  const [authOpen, setAuthOpen] = useState(false);

  const [heroRef,  heroVis]  = useReveal();
  const [servRef,  servVis]  = useReveal();
  const [prodRef,  prodVis]  = useReveal();
  const [membRef,  membVis]  = useReveal();
  const [testRef,  testVis]  = useReveal();

  const marqueeProds = [...PRODUCTS, ...PRODUCTS, ...PRODUCTS];
  const marqueeTests = [...TESTIMONIALS, ...TESTIMONIALS, ...TESTIMONIALS];

  /* ── SVG Lotus for logo (inline, matches mockup) ─────── */
  const LotusIcon = ({ size = 24, color = '#C8A96A' }) => (
    <svg width={size} height={size * 0.75} viewBox="0 0 40 30" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M20 28 C20 28 8 20 8 12 C8 6 13 2 20 8 C27 2 32 6 32 12 C32 20 20 28 20 28Z" stroke={color} strokeWidth="1.2" fill="none"/>
      <path d="M20 28 C20 28 14 22 12 16 C10 10 14 6 20 10 C26 6 30 10 28 16 C26 22 20 28 20 28Z" stroke={color} strokeWidth="1" fill="none" opacity="0.7"/>
      <path d="M20 28 C20 28 17 23 17 18 C17 14 18 11 20 13 C22 11 23 14 23 18 C23 23 20 28 20 28Z" stroke={color} strokeWidth="0.9" fill="none" opacity="0.5"/>
      <path d="M4 18 C4 18 8 14 14 16" stroke={color} strokeWidth="1" fill="none" strokeLinecap="round"/>
      <path d="M36 18 C36 18 32 14 26 16" stroke={color} strokeWidth="1" fill="none" strokeLinecap="round"/>
      <circle cx="20" cy="28.5" r="1" fill={color} opacity="0.6"/>
      <circle cx="20" cy="26" r="0.7" fill={color} opacity="0.5"/>
    </svg>
  );

  /* ── Watercolor leaf SVG (used as decoration) ────────── */
  const LeafDecor = ({ className, style }) => (
    <img
      src="/assets/decor/leaf-large.png"
      alt=""
      className={`pointer-events-none select-none gh-decor ${className}`}
      style={{ ...style }}
    />
  );

  return (
    <div className="gh-home-page" style={{ background: '#FBF7F1', color: '#2E2925', fontFamily: "'DM Sans', sans-serif" }}>

      {/* ── Keyframes ─────────────────────────────────────── */}
      <style>{`
        @keyframes gh-slide { from{transform:translateX(0)} to{transform:translateX(calc(-100% / 3))} }
        .gh-prod  { animation: gh-slide 36s linear infinite; width:max-content; display:flex; gap:14px; }
        .gh-prod:hover  { animation-play-state:paused; }
        .gh-test  { animation: gh-slide 28s linear infinite; width:max-content; display:flex; gap:18px; }
        .gh-test:hover  { animation-play-state:paused; }

        @keyframes floatLeaf { 0%,100%{transform:translate3d(0,0,0) rotate(var(--r,0deg))} 50%{transform:translate3d(0,-9px,0) rotate(var(--r,0deg))} }
        .leaf-anim { animation: floatLeaf 8s ease-in-out infinite; }
        .leaf-anim-slow { animation: floatLeaf 12s ease-in-out infinite; }

        .svc-card { transition: transform 0.35s ease, box-shadow 0.35s ease; }
        .svc-card:hover { transform: translateY(-7px); box-shadow: 0 24px 48px rgba(49,72,58,0.14)!important; }

        .prod-card { transition: transform 0.3s ease, box-shadow 0.3s ease; }
        .prod-card:hover { transform: translateY(-5px); box-shadow: 0 18px 36px rgba(49,72,58,0.12)!important; }

        @keyframes goldshine { to{background-position:200% center} }
        .gold-text {
          background: linear-gradient(90deg,#C8A96A 0%,#EDD9A3 50%,#C8A96A 100%);
          background-size:200% auto;
          -webkit-background-clip:text; -webkit-text-fill-color:transparent;
          animation: goldshine 3s linear infinite;
        }

        @keyframes fadeUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        .fade-up { animation: fadeUp 0.6s ease forwards; }
        .opacity-0 { opacity:0; }

        @keyframes heroFloat { 0%,100%{transform:translateY(0px)} 50%{transform:translateY(-14px)} }
        .hero-float { animation: heroFloat 4s ease-in-out infinite; }

        @keyframes driftDecor { 0%{transform:translateY(0px)} 100%{transform:translateY(-8px)} }
        .decor-drift { animation: driftDecor 7s ease-in-out infinite alternate; }
      `}</style>

      {/* ══════════════════════════════════════════════════
          HERO SECTION
      ══════════════════════════════════════════════════ */}
      <section className="gh-hero" style={{ background: '#FBF7F1', minHeight: '520px', position: 'relative', display: 'flex', alignItems: 'center', overflow: 'hidden' }}>

        {/* Seamless background decoration, blended so it does not look pasted */}
        <img src="/assets/decor/leaf-large.png" alt=""
          className="leaf-anim gh-decor gh-decor-left"
          style={{
            position: 'absolute', top: 78, left: -20,
            width: 175, opacity: 0.58,
            pointerEvents: 'none', userSelect: 'none',
            '--r': '-14deg',
            zIndex: 2,
          }}
        />
        <img src="/assets/decor/spa-stones.png" alt=""
          className="gh-decor gh-decor-stones"
          style={{
            position: 'absolute', bottom: -22, left: -26,
            width: 165, opacity: 0.48,
            pointerEvents: 'none', userSelect: 'none',
            zIndex: 2,
          }}
        />
        <img src="/assets/decor/gold-dust.png" alt=""
          className="gh-decor gh-gold-dust"
          style={{
            position: 'absolute', left: 18, bottom: 44,
            width: 145, opacity: 0.28,
            pointerEvents: 'none', userSelect: 'none',
            zIndex: 2,
          }}
        />

        {/* Gradient halo — glowing ring behind the card */}
        <div style={{
          position: 'absolute', top: 18, right: 28,
          width: '52%', height: 460,
          borderRadius: 48,
          background: 'radial-gradient(ellipse at 52% 50%, rgba(200,169,106,0.32) 0%, rgba(237,213,200,0.22) 36%, rgba(195,220,195,0.13) 58%, transparent 76%)',
          filter: 'blur(36px)',
          zIndex: 0,
          pointerEvents: 'none',
        }} />

        {/* Hero image — glassmorphism floating card */}
        <div style={{
          position: 'absolute', top: 48, right: 52,
          width: '46%', height: '408px', zIndex: 1,
        }}>
          <div className="hero-float" style={{
            width: '100%', height: '100%',
            borderRadius: 24,
            overflow: 'hidden',
            border: '1.5px solid rgba(255,255,255,0.62)',
            boxShadow: '0 28px 70px rgba(49,72,58,0.17), 0 0 0 1px rgba(255,255,255,0.20) inset, 0 8px 36px rgba(200,169,106,0.16)',
            position: 'relative',
          }}>
            <img src="/assets/hero/hero-main.png" alt="GlowHaven Luxury Spa"
              style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center top', display: 'block' }}
            />
            {/* Left-edge fade to blend with page background */}
            <div style={{
              position: 'absolute', inset: 0,
              background: 'linear-gradient(to right, rgba(251,247,241,0.50) 0%, rgba(251,247,241,0.05) 24%, transparent 46%)',
              pointerEvents: 'none',
            }} />
            {/* Inner glass glow overlay */}
            <div style={{
              position: 'absolute', inset: 0,
              borderRadius: 24,
              boxShadow: 'inset 0 0 30px rgba(255,255,255,0.13), inset 0 1px 0 rgba(255,255,255,0.38)',
              pointerEvents: 'none',
            }} />
          </div>
        </div>

        {/* ── LEFT text content ── */}
        <div
          ref={heroRef}
          style={{ position: 'relative', zIndex: 3, maxWidth: 1200, margin: '0 auto', padding: '66px 32px 58px', width: '100%' }}
          className={heroVis ? 'fade-up' : ''}
        >
          <div style={{ maxWidth: 500 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
              <span style={{ display: 'inline-block', width: 38, height: 1.5, background: '#C8A96A' }} />
              <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 11, fontWeight: 600, letterSpacing: '0.26em', textTransform: 'uppercase', color: '#7D9A7B' }}>
                Welcome to GlowHaven
              </span>
            </div>

            <h1 style={{ fontFamily: "'Playfair Display',serif", fontWeight: 600, lineHeight: 1.03, marginBottom: 18, color: '#31483A' }}>
              <span style={{ display: 'block', fontSize: 'clamp(3.1rem,5vw,5.25rem)' }}>Where Beauty</span>
              <span style={{ display: 'block', fontSize: 'clamp(3.1rem,5vw,5.25rem)' }}>
                Meets{' '}
                <em style={{ fontStyle: 'normal', color: '#C96F70' }}>Serenity</em>
              </span>
            </h1>

            <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 15, lineHeight: 1.65, color: '#6F6760', marginBottom: 28, maxWidth: 445 }}>
              A sanctuary for her. Rejuvenating spa rituals, expert salon care, and curated beauty—designed to make you glow.
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <button
                onClick={() => user ? navigate('/services') : setAuthOpen(true)}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '14px 26px', borderRadius: 10, background: '#31483A', color: '#fff', fontFamily: "'DM Sans',sans-serif", fontSize: 14, fontWeight: 600, border: 'none', cursor: 'pointer', transition: 'all 0.3s', boxShadow: '0 10px 22px rgba(49,72,58,0.14)' }}
                onMouseEnter={e => { e.target.style.transform = 'translateY(-2px)'; e.target.style.boxShadow = '0 12px 28px rgba(49,72,58,0.28)'; }}
                onMouseLeave={e => { e.target.style.transform = ''; e.target.style.boxShadow = '0 10px 22px rgba(49,72,58,0.14)'; }}>
                <CalendarCheck size={15} /> Book Appointment
              </button>
              <button
                onClick={() => navigate('/shop')}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '14px 26px', borderRadius: 10, background: '#D76F6F', color: '#fff', fontFamily: "'DM Sans',sans-serif", fontSize: 14, fontWeight: 600, border: 'none', cursor: 'pointer', transition: 'all 0.3s', boxShadow: '0 10px 22px rgba(215,111,111,0.16)' }}
                onMouseEnter={e => { e.target.style.transform = 'translateY(-2px)'; e.target.style.boxShadow = '0 12px 28px rgba(215,111,111,0.3)'; }}
                onMouseLeave={e => { e.target.style.transform = ''; e.target.style.boxShadow = '0 10px 22px rgba(215,111,111,0.16)'; }}>
                <ShoppingBag size={15} /> Shop Collection
              </button>
            </div>
          </div>
        </div>
              
        <img src="/assets/decor/wave-lines.png" alt=""
          className="gh-decor gh-wave"
          style={{
            position: 'absolute', bottom: 0, left: '22%',
            width: '78%', opacity: 0.25,
            pointerEvents: 'none', userSelect: 'none',
            zIndex: 2,
          }}
        />
      </section>

      {/* ══════════════════════════════════════════════════
          TRUST BAR
      ══════════════════════════════════════════════════ */}
      <div style={{ background: 'rgba(255,252,248,0.86)', borderTop: '1px solid #E7DAD0', borderBottom: '1px solid #E7DAD0', backdropFilter: 'blur(8px)', position: 'relative', zIndex: 5 }}>
        <div style={{ maxWidth: 1180, margin: '0 auto', padding: '15px 24px', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)' }}>
          {[
            { icon: '♀', title: 'Women Only',         sub: 'Your safe, private sanctuary' },
            { icon: '✦', title: 'Premium Care',        sub: 'Expertise with luxury' },
            { icon: '❧', title: 'Clean & Conscious',   sub: 'Curated, skin-loving products' },
            { icon: '◈', title: 'Serenity Guaranteed', sub: 'Relax. Reset. Glow.' },
          ].map(({ icon, title, sub }, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '6px 26px', borderRight: i < 3 ? '1px solid #E7DAD0' : 'none' }}>
              <div style={{ width: 34, height: 34, borderRadius: '50%', background: '#F5EFE7', border: '1px solid #E7DAD0', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 15, color: '#C8A96A' }}>
                {icon}
              </div>
              <div>
                <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, fontWeight: 700, color: '#2E2925', marginBottom: 1 }}>{title}</p>
                <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 10.5, color: '#7A6E68' }}>{sub}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ══════════════════════════════════════════════════
          FEATURED SERVICES
      ══════════════════════════════════════════════════ */}
      <section ref={servRef} style={{ background: '#FBF7F1', padding: '48px 0 56px', position: 'relative', overflow: 'hidden' }}>

        <img src="/assets/decor/leaf-large.png" alt=""
          className="leaf-anim gh-decor"
          style={{
            position: 'absolute', top: 16, right: -70,
            width: 200, opacity: 0.30,
            pointerEvents: 'none', userSelect: 'none',
            '--r': '155deg',
          }}
        />
        <img src="/assets/decor/leaf-small.png" alt=""
          className="gh-decor"
          style={{
            position: 'absolute', top: 188, left: -10,
            width: 110, opacity: 0.28,
            pointerEvents: 'none', userSelect: 'none',
            transform: 'rotate(-18deg)',
          }}
        />
        <img src="/assets/decor/spa-stones.png" alt=""
          className="gh-decor"
          style={{
            position: 'absolute', bottom: -12, left: 0,
            width: 155, opacity: 0.40,
            pointerEvents: 'none', userSelect: 'none',
          }}
        />
        <img src="/assets/decor/gold-dust.png" alt=""
          className="gh-decor gh-gold-dust"
          style={{
            position: 'absolute', top: 70, left: 0,
            width: 210, opacity: 0.22,
            pointerEvents: 'none', userSelect: 'none',
          }}
        />

        <div style={{ maxWidth: 1180, margin: '0 auto', padding: '0 24px', position: 'relative', zIndex: 2 }}>
          <div style={{ textAlign: 'center', marginBottom: 32 }}
            className={servVis ? 'fade-up' : 'opacity-0'}>
            <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 10, fontWeight: 600, letterSpacing: '0.24em', textTransform: 'uppercase', color: '#C8A96A', marginBottom: 10 }}>
              Featured Services
            </p>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, marginBottom: 10 }}>
              <span style={{ display: 'inline-block', height: 1, width: 60, background: '#E7DAD0' }} />
              <LotusIcon size={18} />
              <span style={{ display: 'inline-block', height: 1, width: 60, background: '#E7DAD0' }} />
            </div>
            <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 'clamp(2rem,3vw,2.8rem)', fontWeight: 500, color: '#31483A' }}>
              Indulge in Expert Care
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 14 }}>
            {SERVICES.map((svc, i) => (
              <div key={i}
                className={`svc-card ${servVis ? 'fade-up' : 'opacity-0'}`}
                style={{
                  background: '#FFFCF8',
                  borderRadius: 14,
                  border: '1px solid #E8DDD4',
                  boxShadow: '0 10px 22px rgba(49,72,58,0.08)',
                  overflow: 'hidden',
                  cursor: 'pointer',
                  animationDelay: `${i * 80}ms`,
                  animationFillMode: 'both',
                }}
                onClick={() => navigate(`/services?category=${svc.cat}`)}>

                <div style={{ position: 'relative', overflow: 'hidden', height: 146 }}>
                  <img src={svc.img} alt={svc.label}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center', transition: 'transform 0.5s ease' }}
                    onMouseEnter={e => e.target.style.transform = 'scale(1.06)'}
                    onMouseLeave={e => e.target.style.transform = 'scale(1)'}
                  />
                  <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, transparent 56%, rgba(255,252,248,0.25) 100%)' }} />
                </div>

                <div style={{ display: 'flex', justifyContent: 'center', marginTop: -19, position: 'relative', zIndex: 2 }}>
                  <div style={{ width: 38, height: 38, borderRadius: '50%', background: '#FFFBF7', border: '1.5px solid #E7DAD0', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 5px 10px rgba(49,72,58,0.10)' }}>
                    <LotusIcon size={18} color="#D76F6F" />
                  </div>
                </div>

                <div style={{ padding: '10px 13px 18px', textAlign: 'center' }}>
                  <h3 style={{ fontFamily: "'Playfair Display',serif", fontSize: 18, fontWeight: 500, color: '#2E2925', marginBottom: 6 }}>{svc.label}</h3>
                  <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 11, color: '#7A6E68', lineHeight: 1.5, minHeight: 49, marginBottom: 9 }}>{svc.desc}</p>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontFamily: "'DM Sans',sans-serif", fontSize: 11, fontWeight: 600, color: '#D76F6F' }}>
                    Learn More <ArrowRight size={10} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════
          SIGNATURE PRODUCTS — sage green section
      ══════════════════════════════════════════════════ */}
      <section ref={prodRef} style={{ background: '#FBF7F1', padding: '0 0 0', position: 'relative', overflow: 'hidden' }}>
        <div style={{ maxWidth: 1260, margin: '0 auto', padding: '0 18px', position: 'relative', zIndex: 1 }}>
          <div className="gh-product-shell" style={{
            position: 'relative',
            overflow: 'hidden',
            borderRadius: 18,
            padding: '34px 24px 34px',
            background: 'linear-gradient(105deg, rgba(232,239,228,0.98) 0%, rgba(232,239,228,0.92) 42%, rgba(245,239,231,0.95) 77%, rgba(237,213,200,0.72) 100%)',
            border: '1px solid rgba(231,218,208,0.78)',
            boxShadow: '0 10px 28px rgba(49,72,58,0.08)',
          }}>
            {/* Botanical leaf — top-right corner, rotated inward */}
            <img src="/assets/decor/leaf-large.png" alt=""
              className="leaf-anim gh-decor"
              style={{ position: 'absolute', top: -10, right: -15, width: 180, opacity: 0.25, pointerEvents: 'none', userSelect: 'none', '--r': '-15deg' }}
            />
            {/* Zen stones — bottom-left corner */}
            <img src="/assets/decor/spa-stones.png" alt=""
              className="decor-drift gh-decor"
              style={{ position: 'absolute', bottom: -20, left: -10, width: 160, opacity: 0.30, pointerEvents: 'none', userSelect: 'none' }}
            />
            {/* Leaf sprig — bottom-right corner */}
            <img src="/assets/decor/leaf-small.png" alt=""
              className="leaf-anim gh-decor"
              style={{ position: 'absolute', bottom: -12, right: -18, width: 130, opacity: 0.27, pointerEvents: 'none', userSelect: 'none', '--r': '25deg' }}
            />
            {/* Gold dust — top-left, very faded so it never competes with text */}
            <img src="/assets/decor/gold-dust.png" alt=""
              className="decor-drift gh-decor gh-gold-dust"
              style={{ position: 'absolute', top: 10, left: 14, width: 120, opacity: 0.15, pointerEvents: 'none', userSelect: 'none' }}
            />

            <div style={{ display: 'flex', alignItems: 'center', gap: 42, position: 'relative', zIndex: 2 }}>
              <div style={{ width: 245, flexShrink: 0, paddingLeft: 8 }}>
                <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 10, fontWeight: 700, letterSpacing: '0.22em', textTransform: 'uppercase', color: '#C4845A', marginBottom: 9 }}>
                  Signature Products
                </p>
                <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 'clamp(2rem,3vw,2.75rem)', fontWeight: 500, color: '#31483A', lineHeight: 1.08, marginBottom: 12 }}>
                  Curated for Radiance
                </h2>
                <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, color: '#5A6B5C', lineHeight: 1.6, marginBottom: 20 }}>
                  Premium, clean beauty essentials for your everyday glow.
                </p>
                <Link to="/shop"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '12px 22px', borderRadius: 8, background: '#31483A', color: '#fff', fontFamily: "'DM Sans',sans-serif", fontSize: 12, fontWeight: 700, textDecoration: 'none', transition: 'all 0.3s' }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(49,72,58,0.25)'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = ''; }}>
                  Shop All Products <ArrowRight size={13} />
                </Link>
              </div>

              <div style={{ flex: 1, overflow: 'hidden', position: 'relative', minWidth: 0 }}>
                <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 46, background: 'linear-gradient(to right, rgba(232,239,228,0.95), transparent)', zIndex: 2, pointerEvents: 'none' }} />
                <div style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: 46, background: 'linear-gradient(to left, rgba(245,239,231,0.88), transparent)', zIndex: 2, pointerEvents: 'none' }} />

                <div className="gh-prod">
                  {marqueeProds.map((prod, i) => (
                    <div key={`p-${i}`}
                      className="prod-card"
                      style={{ width: 154, flexShrink: 0, borderRadius: 13, overflow: 'hidden', background: 'rgba(255,252,248,0.92)', backdropFilter: 'blur(8px)', border: '1px solid rgba(231,218,208,0.88)', boxShadow: '0 8px 18px rgba(49,72,58,0.08)' }}>
                      <div style={{ height: 142, background: 'linear-gradient(160deg,#FBF7F1 0%,#F5EFE7 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
                        <img src={prod.img} alt={prod.name}
                          style={{ height: '88%', width: '88%', objectFit: 'contain', transition: 'transform 0.5s ease', filter: 'drop-shadow(0 8px 12px rgba(49,72,58,0.08))' }}
                          onMouseEnter={e => e.target.style.transform = 'scale(1.06)'}
                          onMouseLeave={e => e.target.style.transform = 'scale(1)'}
                        />
                        <button
                          onClick={e => e.stopPropagation()}
                          style={{ position: 'absolute', top: 8, right: 8, width: 24, height: 24, borderRadius: '50%', background: 'rgba(255,255,255,0.90)', backdropFilter: 'blur(4px)', border: '1px solid rgba(231,218,208,0.55)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, color: '#D76F6F', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
                          ♡
                        </button>
                      </div>
                      <div style={{ padding: '10px 11px 12px', textAlign: 'center' }}>
                        <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 10.5, fontWeight: 700, color: '#2E2925', lineHeight: 1.35, marginBottom: 4, minHeight: 30, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{prod.name}</p>
                        <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 12, fontWeight: 700, color: '#31483A' }}>PKR {prod.price.toLocaleString()}</p>
                        <button
                          onClick={() => addToCart({ ...prod, _id: `prod-${i}`, price: prod.price })}
                          style={{ width: '100%', marginTop: 8, padding: '6px 0', borderRadius: 9, border: '1px solid #E7DAD0', background: 'rgba(255,255,255,0.30)', fontFamily: "'DM Sans',sans-serif", fontSize: 10.5, fontWeight: 700, color: '#C4845A', cursor: 'pointer', transition: 'all 0.2s' }}
                          onMouseEnter={e => { e.target.style.background = '#D76F6F'; e.target.style.color = '#fff'; e.target.style.borderColor = '#D76F6F'; }}
                          onMouseLeave={e => { e.target.style.background = 'rgba(255,255,255,0.30)'; e.target.style.color = '#C4845A'; e.target.style.borderColor = '#E7DAD0'; }}>
                          Add to Bag
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════
          MEMBERSHIP PLANS
      ══════════════════════════════════════════════════ */}
      <section ref={membRef} style={{ background: 'radial-gradient(ellipse at top right, rgba(196,100,122,0.06) 0%, transparent 60%), radial-gradient(ellipse at bottom left, rgba(201,149,106,0.08) 0%, transparent 60%), linear-gradient(135deg, #f9f3ee 0%, #f0e8e0 50%, #faf6f2 100%)', borderTop: '1px solid rgba(201,149,106,0.15)', borderBottom: '1px solid rgba(201,149,106,0.15)', padding: '80px 0', position: 'relative' }}>
        {/* Top wave — blends in from cream section above */}
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, lineHeight: 0, zIndex: 1, pointerEvents: 'none' }}>
          <svg viewBox="0 0 1440 52" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none" style={{ display: 'block', width: '100%', height: 52 }}>
            <path d="M0,0 C360,52 1080,52 1440,0 L1440,0 L0,0 Z" fill="#FBF7F1"/>
          </svg>
        </div>
        {/* Bottom wave — blends out into testimonials section below */}
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, lineHeight: 0, zIndex: 1, pointerEvents: 'none' }}>
          <svg viewBox="0 0 1440 52" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none" style={{ display: 'block', width: '100%', height: 52 }}>
            <path d="M0,52 C360,0 1080,0 1440,52 L1440,52 L0,52 Z" fill="#f5ede6"/>
          </svg>
        </div>
        <img src="/assets/decor/wave-lines.png" alt=""
          className="gh-decor gh-wave"
          style={{ position: 'absolute', top: -8, left: 0, width: '100%', opacity: 0.18, pointerEvents: 'none' }}
        />
        <img src="/assets/decor/gold-dust.png" alt=""
          className="gh-decor gh-gold-dust"
          style={{ position: 'absolute', left: 40, bottom: 34, width: 155, opacity: 0.20, pointerEvents: 'none' }}
        />

        <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 32px', position: 'relative', zIndex: 2 }}
          className={membVis ? 'fade-up' : 'opacity-0'}>
          {/* Section heading — full-width row above cards */}
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 44 }}>
            <div>
              <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 10, fontWeight: 700, letterSpacing: '0.22em', textTransform: 'uppercase', color: '#C4845A', marginBottom: 10 }}>Membership Plans</p>
              <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 'clamp(1.75rem,2.5vw,2.5rem)', fontWeight: 500, color: '#31483A', lineHeight: 1.18, marginBottom: 8 }}>More Glow, More You</h2>
              <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 14, color: '#7A6E68', lineHeight: 1.65 }}>Choose a plan that pampers you all year round.</p>
            </div>
            <Link to="/membership"
              style={{ flexShrink: 0, marginLeft: 32, display: 'inline-flex', alignItems: 'center', gap: 8, padding: '13px 24px', borderRadius: 8, background: '#31483A', color: '#fff', fontFamily: "'DM Sans',sans-serif", fontSize: 13, fontWeight: 700, textDecoration: 'none', transition: 'all 0.3s' }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(49,72,58,0.25)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = ''; }}>
              Compare Plans <ArrowRight size={14} />
            </Link>
          </div>

          {/* Cards row — full width, paddingTop gives badge room */}
          <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 20, flexWrap: 'nowrap', paddingTop: 24 }}>

            {/* Glass container — 3 plan cards as one visual zone */}
            <div style={{ flex: 1, display: 'flex', gap: 20, alignItems: 'stretch', background: 'rgba(255,255,255,0.60)', backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)', padding: '28px 16px 24px', borderRadius: 24, boxShadow: '0 4px 40px rgba(0,0,0,0.06)', border: '1px solid rgba(255,255,255,0.85)', overflow: 'visible', position: 'relative' }}>
              {MEMBERSHIPS.map((plan, i) => (
                <div key={i} style={{
                  flex: 1,
                  minWidth: 0,
                  position: 'relative',
                  borderRadius: 18,
                  padding: '24px 20px',
                  display: 'flex',
                  flexDirection: 'column',
                  background: plan.popular ? '#D76F6F' : '#FFFBF7',
                  border: plan.popular ? 'none' : '1px solid #E7DAD0',
                  boxShadow: plan.popular ? '0 12px 50px rgba(196,100,122,0.4)' : '0 8px 22px rgba(49,72,58,0.08)',
                  transform: plan.popular ? 'scale(1.03)' : 'none',
                  zIndex: plan.popular ? 1 : 0,
                  transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                }}
                  onMouseEnter={e => {
                    e.currentTarget.style.transform = plan.popular ? 'scale(1.03) translateY(-4px)' : 'translateY(-6px)';
                    e.currentTarget.style.boxShadow = plan.popular ? '0 24px 56px rgba(196,100,122,0.50)' : '0 20px 44px rgba(49,72,58,0.16)';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.transform = plan.popular ? 'scale(1.03)' : '';
                    e.currentTarget.style.boxShadow = plan.popular ? '0 12px 50px rgba(196,100,122,0.4)' : '0 8px 22px rgba(49,72,58,0.08)';
                  }}>

                  {/* MOST LOVED pill badge */}
                  {plan.popular && (
                    <div style={{
                      position: 'absolute', top: -18, left: '50%', transform: 'translateX(-50%)',
                      background: '#C0404E', color: '#fff',
                      fontFamily: "'DM Sans',sans-serif", fontSize: 10, fontWeight: 700,
                      letterSpacing: '0.16em', padding: '5px 18px', borderRadius: 999,
                      whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(192,64,78,0.40)',
                    }}>
                      ★ MOST LOVED
                    </div>
                  )}

                  <div style={{ textAlign: 'center', marginBottom: 12 }}>
                    <LotusIcon size={28} color={plan.popular ? '#fff' : '#C8A96A'} />
                  </div>
                  <p style={{ textAlign: 'center', fontFamily: "'Playfair Display',serif", fontSize: 24, fontWeight: 500, color: plan.popular ? '#fff' : '#2E2925', marginBottom: 2 }}>{plan.name}</p>
                  <p style={{ textAlign: 'center', fontFamily: "'DM Sans',sans-serif", fontSize: 11.5, color: plan.popular ? 'rgba(255,255,255,0.75)' : '#7A6E68', marginBottom: 12 }}>{plan.tagline}</p>
                  <p style={{ textAlign: 'center', fontFamily: "'Playfair Display',serif", fontSize: 30, fontWeight: 700, color: plan.popular ? '#fff' : '#31483A', lineHeight: 1, marginBottom: 12 }}>
                    PKR {plan.price.toLocaleString()}
                    <span style={{ display: 'block', fontFamily: "'DM Sans',sans-serif", fontSize: 12, fontWeight: 400, color: plan.popular ? 'rgba(255,255,255,0.66)' : '#7A6E68', marginTop: 3 }}>/ month</span>
                  </p>
                  <ul style={{ listStyle: 'none', padding: 0, marginBottom: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {plan.perks.map((p, j) => (
                      <li key={j} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontFamily: "'DM Sans',sans-serif", fontSize: 13, lineHeight: 1.5, color: plan.popular ? 'rgba(255,255,255,0.90)' : '#5A5A4A' }}>
                        <span style={{ color: plan.popular ? '#fff' : '#D76F6F', marginTop: 2, flexShrink: 0, fontWeight: 700 }}>✓</span> {p}
                      </li>
                    ))}
                  </ul>
                  <Link to="/membership"
                    style={{ display: 'block', textAlign: 'center', padding: '13px 11px 11px', marginTop: 'auto', borderRadius: 10, border: plan.popular ? '1.5px solid #fff' : '1.5px solid #C4845A', color: plan.popular ? '#D76F6F' : '#C4845A', background: plan.popular ? '#fff' : 'transparent', fontFamily: "'DM Sans',sans-serif", fontSize: 13, fontWeight: 700, textDecoration: 'none', transition: 'all 0.2s' }}>
                    Join Now
                  </Link>
                </div>
              ))}
            </div>

            {/* Image card — fixed width matches a plan card, stretches to glass container height */}
            <div style={{
              width: 280,
              flexShrink: 0,
              alignSelf: 'stretch',
              borderRadius: 18,
              overflow: 'hidden',
              boxShadow: '0 12px 36px rgba(49,72,58,0.15)',
              position: 'relative',
            }}>
              <img
                src="https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=500&q=80"
                style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center', display: 'block' }}
                alt="Spa"
              />
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, transparent 38%, rgba(15,28,20,0.68))' }} />
              <div style={{ position: 'absolute', bottom: 28, left: 0, right: 0, textAlign: 'center', padding: '0 16px' }}>
                <p style={{ fontFamily: "'Playfair Display',serif", fontStyle: 'italic', fontSize: 22, fontWeight: 600, color: '#fff', textShadow: '0 2px 16px rgba(0,0,0,0.40)', lineHeight: 1.4 }}>
                  You Deserve<br/>to Glow
                </p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════
          TESTIMONIALS
      ══════════════════════════════════════════════════ */}
      <section ref={testRef} style={{ background: 'radial-gradient(ellipse at top right, rgba(196,100,122,0.08) 0%, transparent 55%), #f5ede6', padding: '72px 0 56px', position: 'relative' }}>
        <img src="/assets/decor/spa-stones.png" alt=""
          className="decor-drift gh-decor"
          style={{ position: 'absolute', bottom: 0, left: 0, width: 140, opacity: 0.28, pointerEvents: 'none', userSelect: 'none' }}
        />
        <img src="/assets/decor/leaf-small.png" alt=""
          className="leaf-anim gh-decor"
          style={{ position: 'absolute', top: -10, right: 0, width: 150, opacity: 0.22, pointerEvents: 'none', userSelect: 'none', '--r': '20deg' }}
        />

        <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 24px', position: 'relative', zIndex: 1 }}>
          <div className={testVis ? 'fade-up' : 'opacity-0'} style={{ display: 'grid', gridTemplateColumns: '1fr 3fr', alignItems: 'center', gap: 32 }}>

            {/* Left 25%: heading */}
            <div>
              <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 10, fontWeight: 700, letterSpacing: '0.22em', textTransform: 'uppercase', color: '#7D9A7B', marginBottom: 8 }}>Love From Our Haven</p>
              <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 'clamp(1.65rem,2.4vw,2.25rem)', fontWeight: 500, color: '#31483A', marginBottom: 12 }}>What Our<br/>Clients Say</h2>
              <div style={{ width: 70, height: 1, background: '#C8A96A' }} />
            </div>

            {/* Right 75%: cards — overflow:hidden contains the marquee */}
            <div style={{ position: 'relative', overflow: 'hidden' }}>
              {/* fade edges */}
              <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 56, background: 'linear-gradient(to right, #FBF7F1, transparent)', zIndex: 2, pointerEvents: 'none' }} />
              <div style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: 56, background: 'linear-gradient(to left, #FBF7F1, transparent)', zIndex: 2, pointerEvents: 'none' }} />

              {/* Left arrow */}
              <button
                onClick={() => { const el = document.getElementById('ts'); if (el) el.scrollLeft -= 350; }}
                style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', zIndex: 5, width: 34, height: 34, borderRadius: '50%', background: '#fff', border: '1px solid #E7DAD0', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 2px 12px rgba(49,72,58,0.10)', color: '#7A6E68' }}>
                <ChevronLeft size={17} />
              </button>
              {/* Right arrow */}
              <button
                onClick={() => { const el = document.getElementById('ts'); if (el) el.scrollLeft += 350; }}
                style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', zIndex: 5, width: 34, height: 34, borderRadius: '50%', background: '#fff', border: '1px solid #E7DAD0', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 2px 12px rgba(49,72,58,0.10)', color: '#7A6E68' }}>
                <ChevronRight size={17} />
              </button>

              <div id="ts" style={{ overflow: 'hidden' }}>
                <div className="gh-test">
                  {marqueeTests.map((t, i) => (
                    <div key={`t-${i}`}
                      style={{ width: 315, flexShrink: 0, background: 'rgba(255,252,248,0.94)', backdropFilter: 'blur(12px)', border: '1px solid #E7DAD0', borderRadius: 16, padding: 18, boxShadow: '0 7px 18px rgba(49,72,58,0.06)' }}>
                      <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                        <div style={{ width: 58, height: 58, borderRadius: '50%', background: 'linear-gradient(135deg,#EDD5C8,#D8A7A7)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Playfair Display',serif", fontSize: 22, fontWeight: 600, color: '#D76F6F', flexShrink: 0 }}>
                          {t.init}
                        </div>
                        <div>
                          <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 24, color: '#D76F6F', lineHeight: 0.75 }}>"</div>
                          <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 10.5, color: '#5A5A4A', lineHeight: 1.5, marginBottom: 8 }}>{t.text}</p>
                          <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 11, fontWeight: 700, color: '#2E2925', marginBottom: 2 }}>{t.name}</p>
                          <div style={{ display: 'flex', gap: 2 }}>
                            {Array.from({ length: t.rating }).map((_, j) => (
                              <Star key={j} size={10} fill="#C8A96A" color="#C8A96A" />
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════
          CTA BANNER
      ══════════════════════════════════════════════════ */}
      <section style={{ background: '#31483A', padding: '54px 24px', position: 'relative', overflow: 'hidden', textAlign: 'center' }}>
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 80% 50%,rgba(200,169,106,0.14) 0%,transparent 65%)', pointerEvents: 'none' }} />
        <img src="/assets/decor/leaf-small.png" alt=""
          className="gh-decor"
          style={{ position: 'absolute', right: 40, top: 10, width: 100, opacity: 0.12, filter: 'brightness(3)', mixBlendMode: 'screen', pointerEvents: 'none' }}
        />
        <img src="/assets/decor/leaf-small.png" alt=""
          className="gh-decor"
          style={{ position: 'absolute', left: 40, bottom: 10, width: 90, opacity: 0.10, filter: 'brightness(3)', mixBlendMode: 'screen', pointerEvents: 'none', transform: 'scaleX(-1)' }}
        />
        <div style={{ position: 'relative', zIndex: 1, maxWidth: 600, margin: '0 auto' }}>
          <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 10, letterSpacing: '0.22em', textTransform: 'uppercase', color: 'rgba(200,169,106,0.65)', marginBottom: 12 }}>Begin Your Journey</p>
          <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 'clamp(1.8rem,3vw,2.6rem)', fontWeight: 600, color: '#fff', marginBottom: 14 }}>Ready to Glow?</h2>
          <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 14, color: 'rgba(255,255,255,0.68)', lineHeight: 1.65, marginBottom: 32, maxWidth: 420, margin: '0 auto 32px' }}>
            Book your appointment today and experience the GlowHaven difference. Your sanctuary awaits.
          </p>
          <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              onClick={() => user ? navigate('/services') : setAuthOpen(true)}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '13px 28px', borderRadius: 999, background: '#fff', color: '#31483A', fontFamily: "'DM Sans',sans-serif", fontSize: 14, fontWeight: 500, border: 'none', cursor: 'pointer', transition: 'all 0.3s' }}
              onMouseEnter={e => { e.target.style.transform = 'translateY(-2px)'; }}
              onMouseLeave={e => { e.target.style.transform = ''; }}>
              <CalendarCheck size={15} /> Book Appointment
            </button>
            <button
              onClick={() => navigate('/shop')}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '13px 28px', borderRadius: 999, background: '#D76F6F', color: '#fff', fontFamily: "'DM Sans',sans-serif", fontSize: 14, fontWeight: 500, border: 'none', cursor: 'pointer', transition: 'all 0.3s' }}
              onMouseEnter={e => { e.target.style.transform = 'translateY(-2px)'; }}
              onMouseLeave={e => { e.target.style.transform = ''; }}>
              <ShoppingBag size={15} /> Explore Shop
            </button>
          </div>
        </div>
      </section>

      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} initialMode="register" />
    </div>
  );
}
