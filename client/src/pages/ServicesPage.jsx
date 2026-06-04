import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Clock, ArrowRight, Star, CalendarCheck, ChevronDown, ChevronUp } from 'lucide-react';
import { api } from '../context/AuthContext';
import { useAuth } from '../context/AuthContext';
import AuthModal from '../components/common/AuthModal';

/* ── Category SVG icons (no emojis) ─────────────────── */
function CatIcon({ k, size = 15 }) {
  const p = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' };
  switch (k) {
    case 'all': return (
      <svg {...p}>
        <circle cx="12" cy="12" r="2.5"/>
        <path d="M12 2v3M12 19v3M2 12h3M19 12h3M5.64 5.64l2.12 2.12M16.24 16.24l2.12 2.12M5.64 18.36l2.12-2.12M16.24 7.76l2.12-2.12"/>
      </svg>
    );
    case 'face': return (
      <svg {...p}>
        <circle cx="12" cy="12" r="9"/>
        <circle cx="9.5" cy="10.5" r="1" fill="currentColor" stroke="none"/>
        <circle cx="14.5" cy="10.5" r="1" fill="currentColor" stroke="none"/>
        <path d="M9.5 15c.7.7 1.6 1.1 2.5 1.1s1.8-.4 2.5-1.1"/>
      </svg>
    );
    case 'skin': return (
      <svg {...p}>
        <path d="M12 2C9 7 5 11 5 15a7 7 0 0 0 14 0c0-4-4-8-7-13z"/>
      </svg>
    );
    case 'hair': return (
      <svg {...p}>
        <path d="M7 3c0 5 4 7 4 11S7 19 7 21"/>
        <path d="M12 2c0 5 4 7 4 11s-4 7-4 9"/>
        <path d="M17 4c0 5-4 7-4 11s4 6 4 7"/>
      </svg>
    );
    case 'nails': return (
      <svg {...p}>
        <path d="M12 3C9.2 3 7 5 7 8v1h10V8c0-3-2.2-5-5-5z"/>
        <rect x="6" y="9" width="12" height="12" rx="2"/>
        <path d="M9 14h6"/>
      </svg>
    );
    case 'bridal': return (
      <svg {...p}>
        <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.1L12 17l-6.2 4 2.4-7.1L2 9.4h7.6z"/>
      </svg>
    );
    case 'body': return (
      <svg {...p}>
        <path d="M12 2c-2 5-5 8-5 12.5a5 5 0 0 0 10 0C17 10 14 7 12 2z"/>
        <path d="M12 10c-1 2-1.5 4-1 6"/>
      </svg>
    );
    default: return null;
  }
}

const CATEGORIES = [
  { key: 'all',    label: 'All Services' },
  { key: 'face',   label: 'Face Care'    },
  { key: 'skin',   label: 'Skin Care'    },
  { key: 'hair',   label: 'Hair'         },
  { key: 'nails',  label: 'Nails'        },
  { key: 'bridal', label: 'Bridal'       },
  { key: 'body',   label: 'Body Care'    },
];

const STAFF = [
  { name: 'Sana Ali',      role: 'Senior Facialist'      },
  { name: 'Areeba Khan',   role: 'Skin Care Specialist'  },
  { name: 'Mehwish Raza',  role: 'Hair Stylist'          },
  { name: 'Hina Mansoor',  role: 'Nail Art Expert'       },
  { name: 'Iqra Malik',    role: 'Bridal Beauty Artist'  },
  { name: 'Saba Noor',     role: 'Body Care Specialist'  },
];

/* ── Cloudinary service images (exact secure_urls from Cloudinary MCP) ──────── */
// Keys match every service name in SERVICES_SEED (servicesController.js)
const SVC_IMAGES = {
  // FACE
  'Brightening Facial':         'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930779/17_hydrating_facial_ik7dcv.png',
  'Anti-Aging Facial':          'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930711/09_lymphatic_drainage_facial_n3fjrp.png',
  'Acne Treatment Facial':      'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930776/18_face_acne_treatment_vcduol.png',
  'Express Glow Facial':        'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930744/16_face_detox_purifying_facial_uowmyw.png',
  // SKIN
  'Threading & Eyebrow Design': 'https://res.cloudinary.com/dlhuy89iz/image/upload/v1779174328/25_skin_eyebrow_threading_hkj8em.png',
  'Full Face Threading':        'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930757/20_face_cleansing_f7saai.png',
  'Chemical Peel':              'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930737/12_ultrasonic_skin_scrubbing_eac7pk.png',
  'Blackhead Removal':          'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930577/03_blackhead_whitehead_removal_hyiubk.png',
  // HAIR
  'Haircut & Styling':          'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930801/hair-blow-dry-styling_yorbgc.png',
  'Hair Color & Highlights':    'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930797/hair-dye-color-treatment_egycih.png',
  'Keratin Treatment':          'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930792/hair-keratin-treatment_kuzdrx.png',
  'Hair Spa & Massage':         'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930847/23_herbal_mask_ipuasi.png',
  // NAILS
  'Classic Manicure':           'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930576/01_manicure_pedicure_to8f3c.png',
  'Gel Manicure':               'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930786/nails-french-tips_ijzlrr.png',
  'Luxury Pedicure':            'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930574/02_manicure_pedicure_r7mlet.png',
  'Nail Art & Design':          'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930772/nails-acrylic-nail-art_urdhgr.png',
  // BRIDAL
  'Bridal Makeup':              'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930751/bridal-wedding-package-red_ulvqm4.png',
  'Bridal Package':             'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930805/bridal-nikkah-package-ivory_iyxwe9.png',
  'Pre-Bridal Glow Package':    'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930762/bridal-engagement-package-pink_behuqr.png',
  // BODY
  'Full Body Massage':          'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930574/05_thai_massage_l9g5vw.png',
  'Deep Tissue Massage':        'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930579/06_hot_stone_massage_modest_no27v5.png',
  'Full Body Waxing':           'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930571/04_body_waxing_imexqz.png',
  'GlowHaven Signature Ritual': 'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930700/07_body_scrub_hot_stone_detail_ficb8m.png',
};
const SVC_CAT = {
  face:   'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930779/17_hydrating_facial_ik7dcv.png',
  skin:   'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930776/18_face_acne_treatment_vcduol.png',
  hair:   'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930801/hair-blow-dry-styling_yorbgc.png',
  nails:  'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930788/nail-care_w3krze.jpg',
  bridal: 'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930751/bridal-wedding-package-red_ulvqm4.png',
  body:   'https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930579/06_hot_stone_massage_modest_no27v5.png',
};
const getSvcImg = (svc) => SVC_IMAGES[svc.name] || SVC_CAT[svc.category] || SVC_CAT.face;

export default function ServicesPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user }  = useAuth();
  const [authOpen,       setAuthOpen]       = useState(false);
  const [pendingService, setPendingService] = useState(null);

  const urlCat = new URLSearchParams(location.search).get('category') || 'all';
  const [services, setServices] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [expanded, setExpanded] = useState({});

  useEffect(() => {
    setLoading(true);
    const q = urlCat === 'all' ? '/services' : `/services?category=${urlCat}`;
    api.get(q).then(({ data }) => { setServices(data.services || []); setLoading(false); });
  }, [urlCat]);

  const setCategory   = (cat) => navigate(`/services${cat === 'all' ? '' : `?category=${cat}`}`, { replace: true });
  const scrollToGrid  = ()    => document.getElementById('services-grid')?.scrollIntoView({ behavior: 'smooth' });
  const toggleExpand  = (id)  => setExpanded(p => ({ ...p, [id]: !p[id] }));
  const ritual        = services.find(s => s.name.includes('Signature'));

  const handleBook = (svc) => {
    if (!user) { setPendingService(svc); setAuthOpen(true); return; }
    if (user.role !== 'customer') return; // admin/staff cannot book
    navigate(`/book/${svc._id}`);
  };

  return (
    <div className="min-h-screen bg-cream">
      <style>{`
        @keyframes heroFloat { 0%,100%{transform:translateY(0px)} 50%{transform:translateY(-14px)} }
        .hero-float { animation: heroFloat 4s ease-in-out infinite; }
        @keyframes fadeUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        .fade-up { animation: fadeUp 0.6s ease forwards; }
        @keyframes floatLeaf { 0%,100%{transform:translate3d(0,0,0) rotate(var(--r,0deg))} 50%{transform:translate3d(0,-9px,0) rotate(var(--r,0deg))} }
        .leaf-anim { animation: floatLeaf 8s ease-in-out infinite; }
      `}</style>

      {/* ── HERO ─────────────────────────────────────────────── */}
      <section style={{ background: '#FBF7F1', minHeight: '520px', position: 'relative', display: 'flex', alignItems: 'center', overflow: 'hidden' }}>
        <img src="/assets/decor/leaf-large.png" alt=""
          className="leaf-anim"
          style={{ position: 'absolute', top: 78, left: -20, width: 175, opacity: 0.58, pointerEvents: 'none', userSelect: 'none', '--r': '-14deg', zIndex: 2 }}
        />
        <img src="/assets/decor/spa-stones.png" alt=""
          style={{ position: 'absolute', bottom: -22, left: -26, width: 165, opacity: 0.48, pointerEvents: 'none', userSelect: 'none', zIndex: 2 }}
        />
        <img src="/assets/decor/gold-dust.png" alt=""
          style={{ position: 'absolute', left: 18, bottom: 44, width: 145, opacity: 0.28, pointerEvents: 'none', userSelect: 'none', zIndex: 2 }}
        />
        <div style={{ position: 'absolute', top: 18, right: 28, width: '52%', height: 460, borderRadius: 48, background: 'radial-gradient(ellipse at 52% 50%, rgba(200,169,106,0.32) 0%, rgba(237,213,200,0.22) 36%, rgba(195,220,195,0.13) 58%, transparent 76%)', filter: 'blur(36px)', zIndex: 0, pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', top: 48, right: 52, width: '46%', height: '408px', zIndex: 1 }}>
          <div className="hero-float" style={{ width: '100%', height: '100%', borderRadius: 24, overflow: 'hidden', border: '1.5px solid rgba(255,255,255,0.62)', boxShadow: '0 28px 70px rgba(49,72,58,0.17), 0 0 0 1px rgba(255,255,255,0.20) inset, 0 8px 36px rgba(200,169,106,0.16)', position: 'relative' }}>
            <img src="https://res.cloudinary.com/dlhuy89iz/image/upload/v1778957074/hero-main_jojbwb.png"
              alt="GlowHaven" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center top', display: 'block' }}/>
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(251,247,241,0.50) 0%, rgba(251,247,241,0.05) 24%, transparent 46%)', pointerEvents: 'none' }} />
            <div style={{ position: 'absolute', inset: 0, borderRadius: 24, boxShadow: 'inset 0 0 30px rgba(255,255,255,0.13), inset 0 1px 0 rgba(255,255,255,0.38)', pointerEvents: 'none' }} />
          </div>
        </div>
        <div className="fade-up" style={{ position: 'relative', zIndex: 3, maxWidth: 1200, margin: '0 auto', padding: '66px 32px 58px', width: '100%' }}>
          <div style={{ maxWidth: 500 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
              <span style={{ display: 'inline-block', width: 38, height: 1.5, background: '#C8A96A' }} />
              <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 11, fontWeight: 600, letterSpacing: '0.26em', textTransform: 'uppercase', color: '#7D9A7B' }}>
                Indulge in Expert Care
              </span>
            </div>
            <h1 style={{ fontFamily: "'Playfair Display',serif", fontWeight: 600, lineHeight: 1.03, marginBottom: 18, color: '#31483A' }}>
              <span style={{ display: 'block', fontSize: 'clamp(3.1rem,5vw,5.25rem)' }}>Our</span>
              <span style={{ display: 'block', fontSize: 'clamp(3.1rem,5vw,5.25rem)' }}>
                <em style={{ fontStyle: 'normal', color: '#C96F70' }}>Services</em>
              </span>
            </h1>
            <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 15, lineHeight: 1.65, color: '#6F6760', marginBottom: 28, maxWidth: 445 }}>
              Expert care, elevated experiences, and luxurious rituals — designed to help you look and feel your absolute best.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <button
                onClick={scrollToGrid}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '14px 26px', borderRadius: 10, background: '#31483A', color: '#fff', fontFamily: "'DM Sans',sans-serif", fontSize: 14, fontWeight: 600, border: 'none', cursor: 'pointer', transition: 'all 0.3s', boxShadow: '0 10px 22px rgba(49,72,58,0.14)' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 12px 28px rgba(49,72,58,0.28)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 10px 22px rgba(49,72,58,0.14)'; }}>
                <CalendarCheck size={15}/> Book Appointment
              </button>
              <button
                onClick={() => document.getElementById('services-grid')?.scrollIntoView({ behavior: 'smooth' })}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '14px 26px', borderRadius: 10, background: '#D76F6F', color: '#fff', fontFamily: "'DM Sans',sans-serif", fontSize: 14, fontWeight: 600, border: 'none', cursor: 'pointer', transition: 'all 0.3s', boxShadow: '0 10px 22px rgba(215,111,111,0.16)' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 12px 28px rgba(215,111,111,0.3)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 10px 22px rgba(215,111,111,0.16)'; }}>
                <ArrowRight size={15}/> Explore Services
              </button>
            </div>
          </div>
        </div>
        <img src="/assets/decor/wave-lines.png" alt=""
          style={{ position: 'absolute', bottom: 0, left: '22%', width: '78%', opacity: 0.25, pointerEvents: 'none', userSelect: 'none', zIndex: 2 }}
        />
      </section>

      {/* ── CATEGORY TABS ─────────────────────────────────── */}
      <div className="sticky top-[57px] z-30 bg-cream/95 backdrop-blur-md border-b border-rose-blush/30 px-4 py-3">
        <div className="max-w-7xl mx-auto overflow-x-auto scrollbar-hide">
          <div className="flex gap-2 pb-1">
            {CATEGORIES.map(({ key, label }) => {
              const active = urlCat === key;
              return (
                <button key={key} onClick={() => setCategory(key)}
                  style={{
                    display: 'inline-flex', alignItems: 'center', gap: 7,
                    padding: '8px 16px', borderRadius: 999,
                    fontSize: 12.5, fontWeight: 600, fontFamily: "'DM Sans',sans-serif",
                    cursor: 'pointer', border: 'none', transition: 'all 0.2s',
                    background: active ? '#C4647A' : '#fff',
                    color: active ? '#fff' : '#5A5A4A',
                    outline: active ? 'none' : '1px solid #e5e7eb',
                    boxShadow: active ? '0 2px 8px rgba(196,100,122,0.22)' : '0 1px 3px rgba(0,0,0,0.06)',
                    whiteSpace: 'nowrap',
                  }}>
                  <CatIcon k={key} size={14}/> {label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── SERVICE CARDS ─────────────────────────────────── */}
      <section id="services-grid" className="py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({length:6}).map((_,i) => (
                <div key={i} className="rounded-2xl bg-cream-dark skeleton h-80"/>
              ))}
            </div>
          ) : services.length === 0 ? (
            <div className="text-center py-20">
              <p className="font-display text-xl text-text-soft">No services found</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {services.map((svc, i) => (
                <div key={svc._id}
                  className="card group animate-fade-up"
                  style={{ animationDelay: `${i * 60}ms`, animationFillMode: 'both' }}>
                  {/* Image */}
                  <div className="relative overflow-hidden" style={{ height: 220, borderRadius: '16px 16px 0 0' }}>
                    <img src={getSvcImg(svc)} alt={svc.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"/>
                    <div className="absolute inset-0 bg-gradient-to-t from-text-dark/30 to-transparent"/>
                    {svc.badge && <div className="absolute top-3 left-3 badge-rose">{svc.badge}</div>}
                    {/* Category icon bubble */}
                    <div style={{
                      position: 'absolute', bottom: 0, left: '50%',
                      transform: 'translate(-50%, 50%)',
                      width: 44, height: 44, borderRadius: '50%',
                      background: '#fff', border: '2px solid #EDD5C8',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      boxShadow: '0 4px 12px rgba(60,45,30,0.12)', color: '#D76F6F',
                    }}>
                      <CatIcon k={svc.category} size={16}/>
                    </div>
                  </div>

                  <div className="p-5 pt-8">
                    <h3 className="font-display text-lg font-semibold text-text-dark mb-1">{svc.name}</h3>
                    <p className="font-sans text-xs text-text-soft leading-relaxed mb-3">{svc.shortDescription}</p>

                    {svc.includes?.length > 0 && (
                      <ul className="space-y-0.5 mb-3">
                        {svc.includes.slice(0, expanded[svc._id] ? undefined : 3).map((inc, j) => (
                          <li key={j} className="flex items-center gap-1.5 font-sans text-xs text-text-mid">
                            <span className="w-1 h-1 rounded-full bg-rose shrink-0"/>{inc}
                          </li>
                        ))}
                        {svc.includes.length > 3 && (
                          <button onClick={() => toggleExpand(svc._id)}
                            className="text-rose font-sans text-xs flex items-center gap-1 hover:gap-1.5 transition-all mt-1">
                            {expanded[svc._id]
                              ? <><ChevronUp size={12}/> Show less</>
                              : <><ChevronDown size={12}/> +{svc.includes.length - 3} more</>}
                          </button>
                        )}
                      </ul>
                    )}

                    <div className="flex items-center gap-3 mb-4">
                      <span className="flex items-center gap-1 font-sans text-xs text-text-soft">
                        <Clock size={11}/> {svc.duration} min
                      </span>
                      {svc.rating > 0 && (
                        <span className="flex items-center gap-1 font-sans text-xs text-text-soft">
                          <Star size={11} className="text-gold fill-gold"/> {svc.rating}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between">
                      <p className="font-display text-lg font-semibold text-rose">From PKR {svc.price.toLocaleString()}</p>
                      <button onClick={() => handleBook(svc)} className="btn-sage text-xs px-4 py-2 gap-1.5">
                        <CalendarCheck size={13}/> Book
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── SIGNATURE PACKAGE BANNER ──────────────────────── */}
      {ritual && (
        <section className="py-6">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="rounded-3xl overflow-hidden grid md:grid-cols-2">
              <div className="bg-cream-deep p-10 flex flex-col justify-center">
                <p className="section-label mb-2">Featured Package</p>
                <h3 className="font-display text-3xl font-semibold text-text-dark mb-2">GlowHaven Signature Ritual</h3>
                <p className="font-sans text-sm text-text-soft mb-4 leading-relaxed">
                  The ultimate self-care experience designed to refresh your skin, relax your body, and uplift your spirit.
                </p>
                <ul className="space-y-1.5 mb-6">
                  {ritual.includes?.map((inc, i) => (
                    <li key={i} className="flex items-center gap-2 font-sans text-sm text-text-mid">
                      <span className="w-4 h-4 rounded-full bg-sage flex items-center justify-center text-white text-[9px]">✓</span>
                      {inc}
                    </li>
                  ))}
                </ul>
                <div className="flex items-center gap-4">
                  <div>
                    <p className="font-display text-2xl font-bold text-sage">PKR {ritual.price.toLocaleString()}</p>
                    <p className="font-sans text-xs text-text-soft">Save PKR 1,551 vs individual</p>
                  </div>
                  <button onClick={() => handleBook(ritual)} className="btn-sage">
                    Book Package <CalendarCheck size={14}/>
                  </button>
                </div>
              </div>
              <div className="relative h-64 md:h-auto">
                <img src="https://res.cloudinary.com/dlhuy89iz/image/upload/v1778930734/12_candle_with_flowers_towel_background_caiotr.png" alt="Signature ritual"
                  className="w-full h-full object-cover"/>
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 glass-panel px-5 py-4 text-center">
                  <p className="font-display text-3xl font-bold text-sage">{ritual.duration}</p>
                  <p className="font-sans text-xs text-text-soft uppercase tracking-wider">MINS</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── OUR EXPERTS ───────────────────────────────────── */}
      <section className="py-14 bg-cream-dark/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="section-title text-center mb-10">Our Experts</h2>
          <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
            {STAFF.map((s, i) => (
              <div key={i} className="text-center group cursor-pointer">
                <div className="w-16 h-16 md:w-20 md:h-20 rounded-full overflow-hidden mx-auto border-2 border-rose-blush group-hover:border-rose transition-colors duration-300 mb-2 shadow-card">
                  <img
                    src={`https://images.unsplash.com/photo-${['1508214751196','1531746020798','1580489944761','1573496359142','1598550880863','1607746882042'][i]}?w=200&q=80`}
                    alt={s.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"/>
                </div>
                <p className="font-sans text-xs font-medium text-text-dark">{s.name}</p>
                <p className="font-sans text-[10px] text-text-soft">{s.role}</p>
                <div className="flex items-center justify-center gap-0.5 mt-1">
                  {Array.from({length:5}).map((_,j) => <Star key={j} size={9} className="text-gold fill-gold"/>)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── BOOK CTA ──────────────────────────────────────── */}
      <section className="py-12 bg-rose/90 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-rose to-rose-light opacity-90"/>
        <div className="relative max-w-5xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <p className="font-sans text-xs tracking-widest uppercase text-white/70 mb-1">Ready to Indulge?</p>
            <h3 className="font-display text-3xl text-white font-semibold">Book Your Appointment Today</h3>
            <p className="font-sans text-sm text-white/70 mt-1">Step into your sanctuary of serenity. We can't wait to pamper you.</p>
          </div>
          <button onClick={scrollToGrid}
            className="shrink-0 flex items-center gap-2 px-7 py-3.5 bg-white text-rose rounded-full font-sans text-sm font-medium hover:bg-cream hover:shadow-glow transition-all duration-300 hover:-translate-y-0.5">
            <CalendarCheck size={16}/> Book Appointment
          </button>
        </div>
      </section>

      <AuthModal
        isOpen={authOpen}
        onClose={() => { setAuthOpen(false); setPendingService(null); }}
        initialMode="login"
        message={pendingService ? `Sign in to book ${pendingService.name}` : undefined}
        onSuccess={(u) => {
          if (u.role === 'customer' && pendingService) {
            navigate(`/book/${pendingService._id}`);
          } else if (u.role === 'admin') {
            navigate('/admin');
          } else if (u.role === 'staff') {
            navigate('/staff');
          }
          setPendingService(null);
        }}
      />
    </div>
  );
}
