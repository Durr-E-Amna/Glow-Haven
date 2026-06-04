// AboutPage.jsx — full revision matching "Our Story" Figma mockup
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CalendarCheck, Star, ChevronLeft, ChevronRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';
import AuthModal from '../components/common/AuthModal';

/* ── Cloudinary image helpers ─────────────────────────── */
// Exact secure_urls from Cloudinary MCP (GlowHaven/about us folder)
const AU = {
  '18_icon_woman_profile.png':          'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930951/18_icon_woman_profile_rjtehc.png',
  '17_icon_handshake.png':              'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930956/17_icon_handshake_zjjwzc.png',
  '16_icon_bottle_leaf.png':            'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930954/16_icon_bottle_leaf_jj5flh.png',
  '15_icon_meditation.png':             'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930948/15_icon_meditation_ef9nvw.png',
  '13_icon_lotus.png':                  'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930944/13_icon_lotus_aiw32q.png',
  '14_icon_heart_hands.png':            'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930946/14_icon_heart_hands_ce18si.png',
  '01_reception_logo_wall.png':         'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930911/01_reception_logo_wall_wmsyyp.png',
  '03_candles_stones_towel.png':        'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930905/03_candles_stones_towel_vgd87q.png',
  '04_spa_treatment_room.png':          'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930907/04_spa_treatment_room_rl8gtq.png',
  '05_salon_lounge_interior.png':       'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930909/05_salon_lounge_interior_kjf93g.png',
  '29_hair_dressing_room.png':          'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930930/29_hair_dressing_room_auuj69.png',
  '24_women_client_1.png':              'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930936/24_women_client_1_qas7fi.png',
  '25_girl_in_robe_client_2.png':       'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930960/25_girl_in_robe_client_2_gnv8bp.png',
  '26_girl_in_robe_client_3.png':       'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930929/26_girl_in_robe_client_3_s27mn6.png',
  '27_girl_in_robe_client_4.png':       'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930932/27_girl_in_robe_client_4_i5hts3.png',
  '28_girl_in_robe_client_5.png':       'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930925/28_girl_in_robe_client_5_coljoc.png',
  '12_women_in_robes_conversation.png': 'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930921/12_women_in_robes_conversation_r7tll5.png',
  // Decorative leaf details not in Cloudinary — served from local public assets
  '21_leaf_detail_one.png':             '/assets/About Us/21_leaf_detail_one.png',
  '22_leaf_detail_two.png':             '/assets/About Us/22_leaf_detail_two.png',
  '23_leaf_detail_three.png':           '/assets/About Us/23_leaf_detail_three.png',
};
const au    = (f) => AU[f] || '';
// Decor assets not in Cloudinary — served from local public assets
const decor = (f) => `/assets/decor/${f}`;

/* ── Data ────────────────────────────────────────────── */
const TRUST = [
  { icon: '18_icon_woman_profile.png', title: 'Women Only',         sub: 'Your safe, private sanctuary'  },
  { icon: '17_icon_handshake.png',     title: 'Premium Care',        sub: 'Expertise with luxury'         },
  { icon: '16_icon_bottle_leaf.png',   title: 'Clean & Conscious',   sub: 'Curated, skin-loving products' },
  { icon: '15_icon_meditation.png',    title: 'Serenity Guaranteed', sub: 'Relax. Reset. Glow.'           },
];

const VALUES = [
  { icon: '13_icon_lotus.png',       title: 'Empower Women',    sub: "Uplift confidence and celebrate every woman's beauty."   },
  { icon: '15_icon_meditation.png',  title: 'Holistic Wellness', sub: 'Nurture mind, body, and soul for lasting well-being.'   },
  { icon: '14_icon_heart_hands.png', title: 'Authentic Care',    sub: 'Honest, personalized care with every detail.'           },
  { icon: '16_icon_bottle_leaf.png', title: 'Clean & Conscious', sub: 'Safe, sustainable, and effective products only.'        },
];

const GALLERY = [
  '01_reception_logo_wall.png',
  '03_candles_stones_towel.png',
  '04_spa_treatment_room.png',
  '05_salon_lounge_interior.png',
  '29_hair_dressing_room.png',
];

const TEAM = [
  { name: 'Anaya S.',    role: 'Founder & Wellness Expert', photo: '24_women_client_1.png'        },
  { name: 'Meera K.',    role: 'Senior Esthetician',         photo: '25_girl_in_robe_client_2.png' },
  { name: 'Priyanka T.', role: 'Hair & Color Specialist',    photo: '26_girl_in_robe_client_3.png' },
  { name: 'Ritika P.',   role: 'Nail Art & Care Expert',     photo: '28_girl_in_robe_client_5.png' },
  { name: 'Sara A.',     role: 'Spa Therapist',              photo: '27_girl_in_robe_client_4.png' },
];

const STATS = [
  { value: '5,000+',     label: 'Happy Clients' },
  { value: '4.9 ★',      label: 'Client Rating'  },
  { value: 'Certified',  label: 'Experts'         },
  { value: 'Premium',    label: 'Products'        },
  { value: 'Hygiene',    label: 'First'           },
  { value: 'Women Only', label: 'Always'          },
];

const TESTIMONIALS = [
  { name: 'Anaya S.',    role: 'Regular Client',   photo: '25_girl_in_robe_client_2.png', rating: 5,
    text: 'GlowHaven is my happy place! The service is divine and the ambience is pure bliss.' },
  { name: 'Meera K.',    role: 'Member since 2023', photo: '26_girl_in_robe_client_3.png', rating: 5,
    text: 'From facials to hair treatments, every service is done with so much care and expertise.' },
  { name: 'Priyanka T.', role: 'Loyal Client',      photo: '28_girl_in_robe_client_5.png', rating: 5,
    text: 'I leave every time feeling refreshed, confident, and glowing inside out.' },
  { name: 'Sara R.',     role: 'Happy Client',      photo: '24_women_client_1.png',        rating: 5,
    text: 'The bridal package was absolutely perfect. My wedding day was magical, thanks to the GlowHaven team!' },
  { name: 'Nadia F.',    role: 'Regular Client',    photo: '27_girl_in_robe_client_4.png', rating: 5,
    text: 'The products are amazing and the membership is totally worth it! I feel so pampered every time.' },
];

/* ── Brand design tokens — aligned with Homepage ─────── */
const C = {
  cream:  '#FBF7F1',
  green:  '#31483A',
  gold:   '#C8A96A',
  rose:   '#D76F6F',
  body:   '#5A5A4A',
  gray:   '#7A6E68',
  card:   '#FFFBF7',
  border: 'rgba(200,169,106,0.20)',
};

/* ════════════════════════════════════════════════════════ */
export default function AboutPage() {
  const { user }  = useAuth();
  const navigate  = useNavigate();
  const [authOpen, setAuthOpen] = useState(false);
  const [testIdx,  setTestIdx]  = useState(0);
  const [hovTeam,  setHovTeam]  = useState(null);

  const prevTest = () => setTestIdx(i => (i - 1 + TESTIMONIALS.length) % TESTIMONIALS.length);
  const nextTest = () => setTestIdx(i => (i + 1) % TESTIMONIALS.length);
  const visible  = [0, 1, 2].map(off => TESTIMONIALS[(testIdx + off) % TESTIMONIALS.length]);

  return (
    <div style={{ background: C.cream, minHeight: '100vh', fontFamily: "'DM Sans',sans-serif", color: C.body }}>

      {/* ── Global animations ─────────────────────────── */}
      <style>{`
        @keyframes floatDecor {
          0%,100% { transform: translateY(0px)  rotate(0deg);  }
          33%      { transform: translateY(-7px) rotate(1deg);  }
          66%      { transform: translateY(-3px) rotate(-1deg); }
        }
        .gh-l1 { animation: floatDecor 7s  ease-in-out infinite; }
        .gh-l2 { animation: floatDecor 9s  ease-in-out infinite; animation-delay: 2s; }
        .gh-l3 { animation: floatDecor 11s ease-in-out infinite; animation-delay: 4s; }
        .gh-dc { mix-blend-mode: multiply; pointer-events: none; user-select: none; filter: contrast(1.1) brightness(1.05); }
        .gh-gi { display: block; width: 100%; height: 100%; object-fit: cover; transition: transform 0.45s ease; }
        .gh-gi:hover { transform: scale(1.04); }
        @keyframes heroFloat { 0%,100%{transform:translateY(0px)} 50%{transform:translateY(-14px)} }
        .hero-float { animation: heroFloat 4s ease-in-out infinite; }
        @keyframes fadeUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        .fade-up { animation: fadeUp 0.6s ease forwards; }
        @keyframes floatLeaf { 0%,100%{transform:translate3d(0,0,0) rotate(var(--r,0deg))} 50%{transform:translate3d(0,-9px,0) rotate(var(--r,0deg))} }
        .leaf-anim { animation: floatLeaf 8s ease-in-out infinite; }
      `}</style>

      {/* ════════════════════════════════════════════════
          1 ─ HERO
      ════════════════════════════════════════════════ */}
      <section style={{ background: '#FBF7F1', minHeight: '520px', position: 'relative', display: 'flex', alignItems: 'center', overflow: 'hidden' }}>
        <img src="/assets/decor/leaf-large.png" alt="" className="leaf-anim"
          style={{ position: 'absolute', top: 78, left: -20, width: 175, opacity: 0.58, pointerEvents: 'none', userSelect: 'none', '--r': '-14deg', zIndex: 2 }} />
        <img src="/assets/decor/spa-stones.png" alt=""
          style={{ position: 'absolute', bottom: -22, left: -26, width: 165, opacity: 0.48, pointerEvents: 'none', userSelect: 'none', zIndex: 2 }} />
        <img src="/assets/decor/gold-dust.png" alt=""
          style={{ position: 'absolute', left: 18, bottom: 44, width: 145, opacity: 0.28, pointerEvents: 'none', userSelect: 'none', zIndex: 2 }} />
        <div style={{ position: 'absolute', top: 18, right: 28, width: '52%', height: 460, borderRadius: 48, background: 'radial-gradient(ellipse at 52% 50%, rgba(200,169,106,0.32) 0%, rgba(237,213,200,0.22) 36%, rgba(195,220,195,0.13) 58%, transparent 76%)', filter: 'blur(36px)', zIndex: 0, pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', top: 48, right: 52, width: '46%', height: '408px', zIndex: 1 }}>
          <div className="hero-float" style={{ width: '100%', height: '100%', borderRadius: 24, overflow: 'hidden', border: '1.5px solid rgba(255,255,255,0.62)', boxShadow: '0 28px 70px rgba(49,72,58,0.17), 0 0 0 1px rgba(255,255,255,0.20) inset, 0 8px 36px rgba(200,169,106,0.16)', position: 'relative' }}>
            <img src="https://res.cloudinary.com/dlhuy89iz/image/upload/v1778957074/hero-main_jojbwb.png"
              alt="GlowHaven" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center top', display: 'block' }} />
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(251,247,241,0.50) 0%, rgba(251,247,241,0.05) 24%, transparent 46%)', pointerEvents: 'none' }} />
            <div style={{ position: 'absolute', inset: 0, borderRadius: 24, boxShadow: 'inset 0 0 30px rgba(255,255,255,0.13), inset 0 1px 0 rgba(255,255,255,0.38)', pointerEvents: 'none' }} />
          </div>
        </div>
        <div className="fade-up" style={{ position: 'relative', zIndex: 3, maxWidth: 1200, margin: '0 auto', padding: '66px 32px 58px', width: '100%' }}>
          <div style={{ maxWidth: 500 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
              <span style={{ display: 'inline-block', width: 38, height: 1.5, background: '#C8A96A' }} />
              <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 11, fontWeight: 600, letterSpacing: '0.26em', textTransform: 'uppercase', color: '#7D9A7B' }}>
                About GlowHaven
              </span>
            </div>
            <h1 style={{ fontFamily: "'Playfair Display',serif", fontWeight: 600, lineHeight: 1.03, marginBottom: 18, color: '#31483A' }}>
              <span style={{ display: 'block', fontSize: 'clamp(3.1rem,5vw,5.25rem)' }}>Our</span>
              <span style={{ display: 'block', fontSize: 'clamp(3.1rem,5vw,5.25rem)' }}>
                <em style={{ fontStyle: 'normal', color: '#C96F70' }}>Story</em>
              </span>
            </h1>
            <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 15, lineHeight: 1.65, color: '#6F6760', marginBottom: 28, maxWidth: 445 }}>
              GlowHaven was born from a simple belief — every woman deserves a sanctuary where she can pause, breathe, and be truly cared for.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <button
                onClick={() => user ? navigate('/services') : setAuthOpen(true)}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '14px 26px', borderRadius: 10, background: '#31483A', color: '#fff', fontSize: 14, fontWeight: 600, border: 'none', cursor: 'pointer', transition: 'all 0.3s', boxShadow: '0 10px 22px rgba(49,72,58,0.14)' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 14px 28px rgba(49,72,58,0.22)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 10px 22px rgba(49,72,58,0.14)'; }}>
                <CalendarCheck size={15} /> Book Appointment
              </button>
              <Link to="/services"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '14px 26px', borderRadius: 10, background: '#D76F6F', color: '#fff', fontSize: 14, fontWeight: 600, border: 'none', textDecoration: 'none', cursor: 'pointer', transition: 'all 0.3s', boxShadow: '0 10px 22px rgba(215,111,111,0.16)' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 14px 28px rgba(215,111,111,0.26)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 10px 22px rgba(215,111,111,0.16)'; }}>
                Explore Services <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>
        <img src="/assets/decor/wave-lines.png" alt=""
          style={{ position: 'absolute', bottom: 0, left: '22%', width: '78%', opacity: 0.25, pointerEvents: 'none', userSelect: 'none', zIndex: 2 }} />
      </section>

      {/* ════════════════════════════════════════════════
          2 ─ TRUST STRIP  (4 pillars)
      ════════════════════════════════════════════════ */}
      <div style={{ background: '#fff', borderBottom: `1px solid ${C.border}` }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 40px',
          display: 'grid', gridTemplateColumns: 'repeat(4,1fr)' }}>
          {TRUST.map(({ icon, title, sub }, i) => (
            <div key={i} style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center',
              padding: '32px 24px',
              borderRight: i < 3 ? `1px solid ${C.border}` : 'none',
            }}>
              <div style={{
                width: 88, height: 88, marginBottom: 16, borderRadius: '50%',
                background: '#fff',
                border: '1.5px solid rgba(200,169,106,0.28)',
                boxShadow: '0 4px 18px rgba(49,72,58,0.09)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <img src={au(icon)} alt=""
                  style={{ width: 56, height: 56, objectFit: 'contain', mixBlendMode: 'multiply', display: 'block' }} />
              </div>
              <p style={{ fontSize: 13.5, fontWeight: 700, color: C.green, marginBottom: 6 }}>{title}</p>
              <p style={{ fontSize: 12.5, color: C.gray, lineHeight: 1.6 }}>{sub}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ════════════════════════════════════════════════
          3 ─ MISSION / VALUES
      ════════════════════════════════════════════════ */}
      <section style={{ background: C.cream, padding: '76px 0', position: 'relative', overflow: 'hidden' }}>
        <img src={au('23_leaf_detail_three.png')} alt="" className="gh-dc gh-l3"
          style={{ position: 'absolute', top: -20, right: -28, width: 225, opacity: 0.27,
            transform: 'scaleX(-1)', zIndex: 0 }} />

        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 40px', position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 72, alignItems: 'start' }}>

            {/* Left — Our Journey */}
            <div>
              <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.24em',
                textTransform: 'uppercase', color: C.gold, marginBottom: 12 }}>Our Journey</p>
              <h2 style={{ fontFamily: "'Playfair Display',serif", fontWeight: 600,
                fontSize: 'clamp(1.8rem,2.5vw,2.6rem)', color: C.green, lineHeight: 1.22, marginBottom: 18 }}>
                A Sanctuary,<br />Thoughtfully Created
              </h2>
              <p style={{ fontSize: 14, color: C.body, lineHeight: 1.78, marginBottom: 14 }}>
                From the soft glow of our spaces to the gentle touch of our experts, every detail at GlowHaven
                is designed to help you feel seen, supported, and beautiful — inside and out.
              </p>
              <p style={{ fontSize: 14, color: C.body, lineHeight: 1.78, marginBottom: 28 }}>
                We blend ancient wellness traditions with modern beauty innovations to create rituals that restore, renew, and empower.
              </p>
              <a href="#"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 600,
                  color: C.rose, textDecoration: 'none', transition: 'gap 0.2s' }}
                onMouseEnter={e => { e.currentTarget.style.gap = '10px'; }}
                onMouseLeave={e => { e.currentTarget.style.gap = '6px'; }}>
                Learn More About Us <ArrowRight size={13} />
              </a>
            </div>

            {/* Right — Values 4-col icon grid */}
            <div>
              <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.24em',
                textTransform: 'uppercase', color: C.gold, marginBottom: 24 }}>Our Mission & Values</p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 20 }}>
                {VALUES.map(({ icon, title, sub }, i) => (
                  <div key={i} style={{ textAlign: 'center' }}>
                    <div style={{
                      width: 86, height: 86, margin: '0 auto 16px', borderRadius: '50%',
                      background: '#fff',
                      border: '1.5px solid rgba(200,169,106,0.28)',
                      boxShadow: '0 4px 18px rgba(49,72,58,0.09)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      <img src={au(icon)} alt=""
                        style={{ width: 54, height: 54, objectFit: 'contain', mixBlendMode: 'multiply', display: 'block' }} />
                    </div>
                    <p style={{ fontSize: 12.5, fontWeight: 700, color: C.green, marginBottom: 6, lineHeight: 1.3 }}>{title}</p>
                    <p style={{ fontSize: 11.5, color: C.gray, lineHeight: 1.6 }}>{sub}</p>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════
          4 ─ SPLIT CARDS  (Sisterhood · Founder)
      ════════════════════════════════════════════════ */}
      <section style={{ background: C.cream, padding: '0 0 68px', position: 'relative', overflow: 'hidden' }}>
        <img src={au('21_leaf_detail_one.png')} alt="" className="gh-dc gh-l1"
          style={{ position: 'absolute', top: 12, left: -18, width: 165, opacity: 0.28, zIndex: 0 }} />
        <img src={au('22_leaf_detail_two.png')} alt="" className="gh-dc gh-l2"
          style={{ position: 'absolute', bottom: 0, right: -22, width: 148, opacity: 0.24,
            transform: 'scaleX(-1) scaleY(-1)', zIndex: 0 }} />

        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 40px', position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, alignItems: 'stretch' }}>

            {/* Card A — Sisterhood */}
            <div style={{
              background: C.card, border: `1px solid ${C.border}`, borderRadius: 20,
              overflow: 'hidden', display: 'flex',
              boxShadow: '0 4px 24px rgba(0,0,0,0.06)',
            }}>
              <div style={{ flex: 1, padding: '36px 28px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.22em',
                  textTransform: 'uppercase', color: C.gold, marginBottom: 10 }}>Created for Women, by Women</p>
                <h3 style={{ fontFamily: "'Playfair Display',serif", fontWeight: 600,
                  fontSize: 'clamp(1.2rem,1.7vw,1.6rem)', color: C.green, lineHeight: 1.28, marginBottom: 14 }}>
                  A Space That Truly<br />Understands You
                </h3>
                <p style={{ fontSize: 13.5, color: C.body, lineHeight: 1.74 }}>
                  GlowHaven is more than a spa — it's a sisterhood. A place where you can unwind, be yourself,
                  and leave feeling stronger, softer, and more you.
                </p>
              </div>
              <div style={{ width: '42%', flexShrink: 0, position: 'relative' }}>
                <img src={au('12_women_in_robes_conversation.png')} alt="Women at GlowHaven"
                  style={{ position: 'absolute', inset: 0, width: '100%', height: '100%',
                    objectFit: 'cover', objectPosition: 'center', display: 'block' }} />
              </div>
            </div>

            {/* Card B — Founder note */}
            <div style={{
              background: C.card, border: `1px solid ${C.border}`, borderRadius: 20,
              overflow: 'hidden', display: 'flex',
              boxShadow: '0 4px 24px rgba(0,0,0,0.06)',
            }}>
              <div style={{ flex: 1, padding: '36px 28px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.22em',
                  textTransform: 'uppercase', color: C.gold, marginBottom: 10 }}>A Note from Our Founder</p>
                <h3 style={{ fontFamily: "'Playfair Display',serif", fontWeight: 600,
                  fontSize: 'clamp(1.2rem,1.7vw,1.6rem)', color: C.green, lineHeight: 1.28, marginBottom: 14 }}>
                  A Dream Rooted in Care
                </h3>
                <p style={{ fontSize: 13.5, color: C.body, lineHeight: 1.74, fontStyle: 'italic', marginBottom: 14 }}>
                  "I envisioned GlowHaven as a place where women feel safe, celebrated, and cared for holistically. This is my promise to you."
                </p>
                <p style={{ fontSize: 13.5, color: C.rose, fontWeight: 700, marginBottom: 2 }}>— Anaya Sharma</p>
                <p style={{ fontSize: 12, color: C.gray }}>Founder, GlowHaven Spa & Salon</p>
              </div>
              <div style={{ width: '42%', flexShrink: 0, position: 'relative' }}>
                <img src={au('24_women_client_1.png')} alt="Anaya Sharma, Founder"
                  style={{ position: 'absolute', inset: 0, width: '100%', height: '100%',
                    objectFit: 'cover', objectPosition: 'center top', display: 'block' }} />
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════
          5 ─ GALLERY  "Step Into Serenity"
      ════════════════════════════════════════════════ */}
      <section style={{ background: C.cream, padding: '54px 0 68px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 40px' }}>
          <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.24em',
            textTransform: 'uppercase', color: C.gold, marginBottom: 10 }}>Our Sanctuary</p>
          <h2 style={{ fontFamily: "'Playfair Display',serif", fontWeight: 600,
            fontSize: 'clamp(1.8rem,2.4vw,2.4rem)', color: C.green, marginBottom: 28 }}>
            Step Into Serenity
          </h2>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 12 }}>
            {GALLERY.map((file, i) => (
              <div key={i} style={{ borderRadius: 14, overflow: 'hidden', height: 220 }}>
                <img src={au(file)} alt="" className="gh-gi" />
              </div>
            ))}
          </div>

          <div style={{ textAlign: 'center', marginTop: 28 }}>
            <button
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '12px 34px',
                borderRadius: 8, background: 'transparent', color: C.green, fontSize: 13, fontWeight: 600,
                border: `1.5px solid ${C.green}`, cursor: 'pointer', transition: 'all 0.3s' }}
              onMouseEnter={e => { e.currentTarget.style.background = C.green; e.currentTarget.style.color = '#fff'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = C.green; }}>
              View Gallery
            </button>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════
          6 ─ TEAM  "The Hands That Care"
      ════════════════════════════════════════════════ */}
      <section style={{ background: '#F5EDE6', padding: '60px 0 0', position: 'relative', overflow: 'hidden' }}>
        <img src={decor('spa-stones.png')} alt="" className="gh-dc"
          style={{ position: 'absolute', bottom: 0, left: 0, width: 155, opacity: 0.18, zIndex: 0 }} />
        <img src={au('23_leaf_detail_three.png')} alt="" className="gh-dc gh-l3"
          style={{ position: 'absolute', top: -12, right: -20, width: 188, opacity: 0.22, zIndex: 0 }} />

        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 40px', position: 'relative', zIndex: 1 }}>

          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
            gap: 24, marginBottom: 38 }}>
            <div>
              <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.24em',
                textTransform: 'uppercase', color: C.gold, marginBottom: 8 }}>Meet Our Experts</p>
              <h2 style={{ fontFamily: "'Playfair Display',serif", fontWeight: 600,
                fontSize: 'clamp(1.7rem,2.4vw,2.2rem)', color: C.green }}>
                The Hands That Care
              </h2>
            </div>

            <div style={{
              background: C.card, border: `1px solid ${C.border}`, borderRadius: 14,
              padding: '20px 26px', boxShadow: '0 4px 16px rgba(60,45,30,0.07)',
              textAlign: 'center', minWidth: 200, flexShrink: 0,
            }}>
              <p style={{ fontSize: 13, fontWeight: 700, color: C.green, marginBottom: 6 }}>Join Our Team</p>
              <p style={{ fontSize: 12, color: C.gray, lineHeight: 1.55, marginBottom: 12 }}>
                Passionate about beauty and wellness? Let's grow together.
              </p>
              <a href="#"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12.5,
                  fontWeight: 700, color: C.rose, textDecoration: 'none' }}>
                View Careers <ArrowRight size={11} />
              </a>
            </div>
          </div>

          {/* Team member circles — 120×120, gold border, faces centred */}
          <div style={{ display: 'flex', gap: 44, overflowX: 'auto', paddingBottom: 30 }}>
            {TEAM.map((m, i) => (
              <div key={i} style={{ flexShrink: 0, textAlign: 'center', cursor: 'pointer' }}
                onMouseEnter={() => setHovTeam(i)}
                onMouseLeave={() => setHovTeam(null)}>
                <div style={{
                  width: 120, height: 120, borderRadius: '50%', overflow: 'hidden',
                  margin: '0 auto 12px',
                  border: `2px solid ${hovTeam === i ? C.rose : 'rgba(201,149,106,0.5)'}`,
                  boxShadow: hovTeam === i ? '0 8px 24px rgba(196,100,122,0.22)' : '0 4px 14px rgba(60,45,30,0.09)',
                  transition: 'border-color 0.3s, box-shadow 0.3s',
                }}>
                  <img src={au(m.photo)} alt={m.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top center',
                      transform: hovTeam === i ? 'scale(1.06)' : 'scale(1)',
                      transition: 'transform 0.3s' }} />
                </div>
                <p style={{ fontSize: 15, fontWeight: 600, color: C.green, marginBottom: 3 }}>{m.name}</p>
                <p style={{ fontSize: 13, color: C.gray, marginBottom: 6 }}>{m.role}</p>
                <div style={{ display: 'flex', justifyContent: 'center', gap: 2 }}>
                  {Array.from({ length: 5 }).map((_, j) => (
                    <Star key={j} size={9} fill={C.gold} color={C.gold} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Stats bar */}
        <div style={{ background: 'rgba(45,80,22,0.96)', backdropFilter: 'blur(8px)', marginTop: 34 }}>
          <div style={{ maxWidth: 1200, margin: '0 auto', padding: '18px 40px',
            display: 'grid', gridTemplateColumns: 'repeat(6,1fr)' }}>
            {STATS.map(({ value, label }, i) => (
              <div key={i} style={{ textAlign: 'center', padding: '10px 8px',
                borderRight: i < 5 ? '1px solid rgba(255,255,255,0.14)' : 'none' }}>
                <p style={{ fontFamily: "'Playfair Display',serif", fontSize: 16, fontWeight: 700,
                  color: '#fff', marginBottom: 2 }}>{value}</p>
                <p style={{ fontSize: 10.5, color: 'rgba(255,255,255,0.68)', letterSpacing: '0.05em' }}>{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════
          7 ─ TESTIMONIALS + CTA
      ════════════════════════════════════════════════ */}
      <section style={{ background: C.cream, padding: '76px 0', position: 'relative', overflow: 'hidden' }}>
        <img src={au('21_leaf_detail_one.png')} alt="" className="gh-dc gh-l1"
          style={{ position: 'absolute', bottom: -10, left: -20, width: 160, opacity: 0.25, zIndex: 0 }} />
        <img src={au('22_leaf_detail_two.png')} alt="" className="gh-dc gh-l2"
          style={{ position: 'absolute', bottom: 20, right: -22, width: 142, opacity: 0.22,
            transform: 'scaleX(-1)', zIndex: 0 }} />

        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 40px', position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: 48, alignItems: 'start' }}>

            {/* Testimonial carousel */}
            <div>
              <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.24em',
                textTransform: 'uppercase', color: C.gold, marginBottom: 10 }}>What Our Clients Say</p>
              <h2 style={{ fontFamily: "'Playfair Display',serif", fontWeight: 600,
                fontSize: 'clamp(1.7rem,2.4vw,2.2rem)', color: C.green, marginBottom: 28 }}>
                Real Stories, Real Glow
              </h2>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14 }}>
                {visible.map((t, i) => (
                  <div key={i} style={{
                    background: C.card, border: `1px solid ${C.border}`,
                    borderRadius: 16, padding: '20px 18px',
                    boxShadow: '0 4px 18px rgba(60,45,30,0.07)',
                  }}>
                    <div style={{ fontSize: 34, color: C.rose, lineHeight: 0.7, marginBottom: 12,
                      fontFamily: "'Playfair Display',serif", fontWeight: 700 }}>"</div>
                    <p style={{ fontSize: 12.5, color: C.body, lineHeight: 1.68, marginBottom: 16, minHeight: 64 }}>
                      {t.text}
                    </p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 44, height: 44, borderRadius: '50%', overflow: 'hidden',
                        flexShrink: 0, border: '1.5px solid rgba(201,149,106,0.30)' }}>
                        <img src={au(t.photo)} alt={t.name}
                          style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }} />
                      </div>
                      <div>
                        <p style={{ fontSize: 12, fontWeight: 700, color: C.green, marginBottom: 3 }}>{t.name}</p>
                        <div style={{ display: 'flex', gap: 2 }}>
                          {Array.from({ length: t.rating }).map((_, j) => (
                            <Star key={j} size={9} fill={C.gold} color={C.gold} />
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', gap: 10, marginTop: 22 }}>
                {[{ fn: prevTest, Icon: ChevronLeft }, { fn: nextTest, Icon: ChevronRight }].map(({ fn, Icon }, k) => (
                  <button key={k} onClick={fn}
                    style={{ width: 38, height: 38, borderRadius: '50%', background: '#fff',
                      border: `1px solid ${C.border}`, display: 'flex', alignItems: 'center',
                      justifyContent: 'center', cursor: 'pointer', color: C.green,
                      boxShadow: '0 2px 8px rgba(60,45,30,0.08)', transition: 'all 0.2s' }}
                    onMouseEnter={e => { e.currentTarget.style.background = C.green; e.currentTarget.style.color = '#fff'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = '#fff';  e.currentTarget.style.color = C.green; }}>
                    <Icon size={16} />
                  </button>
                ))}
              </div>
            </div>

            {/* CTA box */}
            <div style={{
              background: C.green, borderRadius: 20, padding: '46px 38px',
              boxShadow: '0 14px 44px rgba(45,80,22,0.26)', position: 'relative', overflow: 'hidden',
            }}>
              <div style={{ position: 'absolute', top: -32, right: -32, width: 190, height: 190,
                borderRadius: '50%', background: 'rgba(201,149,106,0.15)',
                filter: 'blur(38px)', pointerEvents: 'none' }} />

              <p style={{ fontFamily: "'Playfair Display',serif", fontWeight: 600,
                fontSize: 'clamp(1.5rem,2vw,2.1rem)', color: '#fff',
                marginBottom: 14, lineHeight: 1.28, position: 'relative', zIndex: 1 }}>
                Ready to Glow?
              </p>
              <p style={{ fontSize: 13.5, color: 'rgba(255,255,255,0.74)', lineHeight: 1.68,
                marginBottom: 30, position: 'relative', zIndex: 1 }}>
                Book your appointment today and experience the GlowHaven difference.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, position: 'relative', zIndex: 1 }}>
                <button
                  onClick={() => user ? navigate('/services') : setAuthOpen(true)}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                    padding: '13px', borderRadius: 10, background: '#fff', color: C.green,
                    fontSize: 13, fontWeight: 700, border: 'none', cursor: 'pointer', transition: 'all 0.3s' }}
                  onMouseEnter={e => { e.currentTarget.style.background = '#FAF7F2'; e.currentTarget.style.boxShadow = '0 4px 16px rgba(255,255,255,0.22)'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = '#fff';    e.currentTarget.style.boxShadow = ''; }}>
                  <CalendarCheck size={14} /> Book Appointment
                </button>
                <Link to="/services"
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                    padding: '12px', borderRadius: 10, background: 'transparent', color: '#fff',
                    fontSize: 13, fontWeight: 700,
                    border: '1.5px solid rgba(255,255,255,0.46)', textDecoration: 'none', transition: 'all 0.3s' }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.10)'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}>
                  Explore Services <ArrowRight size={13} />
                </Link>
              </div>
            </div>

          </div>
        </div>
      </section>

      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} initialMode="register" />
    </div>
  );
}
