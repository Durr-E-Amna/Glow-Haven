import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext';
import AuthModal from '../components/common/AuthModal';
import { api } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { Phone, Mail, Clock, MapPin, MessageCircle, CalendarCheck, Shield, ChevronRight, Star, ArrowRight } from 'lucide-react';

const SERVICES_LIST = ['Face Care','Skin Care','Hair Styling','Nail Care','Bridal Beauty','Body Care','Membership Enquiry','General'];
const TIME_OPTIONS  = ['9:00 AM','10:00 AM','11:00 AM','12:00 PM','2:00 PM','3:00 PM','4:00 PM','5:00 PM','6:00 PM'];

const TESTIMONIALS = [
  { name:'Anaya S.',    text:'"GlowHaven is my happy place! The ambiance, the staff, the treatments—everything is just exceptional."', rating:5 },
  { name:'Meera K.',    text:'"From facials to hair treatments, every service is done with so much care and expertise."', rating:5 },
  { name:'Priyanka T.', text:'"The products are amazing and the membership is totally worth it! I feel so pampered every time."', rating:5 },
];

export default function ContactPage() {
  const { user }   = useAuth();
  const navigate   = useNavigate();
  const [authOpen, setAuthOpen]   = useState(false);
  const [sending,  setSending]    = useState(false);
  const [booking,  setBooking]    = useState(false);

  const { register: rf, handleSubmit: hs, reset: rs, formState: { errors: e1 } } = useForm();
  const { register: rb, handleSubmit: hb, reset: rb2, formState: { errors: e2 } } = useForm();

  const onSendMessage = async (data) => {
    setSending(true);
    await new Promise(r => setTimeout(r, 1000));
    toast.success("Message sent! We'll reply within a few hours ✨");
    rs(); setSending(false);
  };

  const onBookAppt = async (data) => {
    if (!user) { setAuthOpen(true); return; }
    setBooking(true);
    await new Promise(r => setTimeout(r, 800));
    toast.success('Appointment request received! We will confirm shortly ✨');
    rb2(); setBooking(false);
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
                We'd Love to Hear From You
              </span>
            </div>
            <h1 style={{ fontFamily: "'Playfair Display',serif", fontWeight: 600, lineHeight: 1.03, marginBottom: 18, color: '#31483A' }}>
              <span style={{ display: 'block', fontSize: 'clamp(3.1rem,5vw,5.25rem)' }}>Contact</span>
              <span style={{ display: 'block', fontSize: 'clamp(3.1rem,5vw,5.25rem)' }}>
                <em style={{ fontStyle: 'normal', color: '#C96F70' }}>Us</em>
              </span>
            </h1>
            <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 15, lineHeight: 1.65, color: '#6F6760', marginBottom: 28, maxWidth: 445 }}>
              We're here to help you look and feel your best. Reach out to us or visit our sanctuary for a truly relaxing experience.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <button
                onClick={() => document.querySelector('form')?.scrollIntoView({ behavior: 'smooth' })}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '14px 26px', borderRadius: 10, background: '#31483A', color: '#fff', fontFamily: "'DM Sans',sans-serif", fontSize: 14, fontWeight: 600, border: 'none', cursor: 'pointer', transition: 'all 0.3s', boxShadow: '0 10px 22px rgba(49,72,58,0.14)' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 12px 28px rgba(49,72,58,0.28)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 10px 22px rgba(49,72,58,0.14)'; }}>
                <CalendarCheck size={15}/> Get in Touch
              </button>
              <button
                onClick={() => navigate('/services')}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '14px 26px', borderRadius: 10, background: '#D76F6F', color: '#fff', fontFamily: "'DM Sans',sans-serif", fontSize: 14, fontWeight: 600, border: 'none', cursor: 'pointer', transition: 'all 0.3s', boxShadow: '0 10px 22px rgba(215,111,111,0.16)' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 12px 28px rgba(215,111,111,0.3)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 10px 22px rgba(215,111,111,0.16)'; }}>
                <ArrowRight size={15}/> Our Services
              </button>
            </div>
          </div>
        </div>
        <img src="/assets/decor/wave-lines.png" alt=""
          style={{ position: 'absolute', bottom: 0, left: '22%', width: '78%', opacity: 0.25, pointerEvents: 'none', userSelect: 'none', zIndex: 2 }}
        />
      </section>

      {/* ── THREE-COLUMN CONTACT SECTION ──────────────────────── */}
      <section className="py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-3 gap-6">

            {/* Column 1 — Contact Form */}
            <div className="glass-panel p-7">
              <div className="flex items-center gap-2 mb-5">
                <div className="w-8 h-8 rounded-full bg-sage-mist flex items-center justify-center">
                  <MessageCircle size={15} className="text-sage"/>
                </div>
                <h3 className="font-display text-lg font-semibold text-text-dark">Send Us a Message</h3>
              </div>
              <form onSubmit={hs(onSendMessage)} className="space-y-3.5">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <input {...rf('name', { required: true })} placeholder="Your Name"
                      className="input-luxury text-sm"/>
                    {e1.name && <p className="text-rose text-xs mt-1">Required</p>}
                  </div>
                  <div>
                    <input {...rf('email', { required: true, pattern: /\S+@\S+\.\S+/ })} placeholder="Email Address"
                      className="input-luxury text-sm"/>
                    {e1.email && <p className="text-rose text-xs mt-1">Valid email required</p>}
                  </div>
                </div>
                <input {...rf('phone')} placeholder="Phone Number" className="input-luxury text-sm"/>
                <div className="relative">
                  <select {...rf('subject')} className="input-luxury text-sm appearance-none pr-8">
                    <option value="">Subject</option>
                    {['Booking Enquiry','Product Question','Complaint','General','Partnership'].map(s => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                  <ChevronRight size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-text-soft rotate-90 pointer-events-none"/>
                </div>
                <textarea {...rf('message', { required: true })} rows={4} placeholder="Your Message"
                  className="input-luxury text-sm resize-none"/>
                <p className="font-sans text-xs text-text-soft flex items-center gap-1.5">
                  <Shield size={11} className="text-sage"/> We typically respond within a few hours.
                </p>
                <button type="submit" disabled={sending} className="btn-sage w-full justify-center py-3 text-sm disabled:opacity-60">
                  {sending ? (
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>
                      Sending…
                    </span>
                  ) : (
                    <><Mail size={14}/> Send Message</>
                  )}
                </button>
              </form>
            </div>

            {/* Column 2 — Book Appointment Quick Form */}
            <div className="glass-panel p-7">
              <div className="flex items-center gap-2 mb-5">
                <div className="w-8 h-8 rounded-full bg-rose-petal flex items-center justify-center">
                  <CalendarCheck size={15} className="text-rose"/>
                </div>
                <div>
                  <h3 className="font-display text-lg font-semibold text-text-dark">Book an Appointment</h3>
                  <p className="font-sans text-xs text-text-soft">Quickly book your preferred appointment with us.</p>
                </div>
              </div>
              <form onSubmit={hb(onBookAppt)} className="space-y-3.5">
                <div className="grid grid-cols-2 gap-3">
                  <input {...rb('fullName', { required: true })} placeholder="Full Name" className="input-luxury text-sm"/>
                  <input {...rb('phone', { required: true })} placeholder="Phone Number" className="input-luxury text-sm"/>
                </div>
                <div className="relative">
                  <select {...rb('service', { required: true })} className="input-luxury text-sm appearance-none pr-8">
                    <option value="">Select Service</option>
                    {SERVICES_LIST.map(s => <option key={s}>{s}</option>)}
                  </select>
                  <ChevronRight size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-text-soft rotate-90 pointer-events-none"/>
                </div>
                <div className="relative">
                  <input {...rb('date')} type="date" placeholder="Preferred Date"
                    min={new Date().toISOString().split('T')[0]}
                    className="input-luxury text-sm"/>
                  <CalendarCheck size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-text-soft pointer-events-none"/>
                </div>
                <div className="relative">
                  <select {...rb('time')} className="input-luxury text-sm appearance-none pr-8">
                    <option value="">Preferred Time</option>
                    {TIME_OPTIONS.map(t => <option key={t}>{t}</option>)}
                  </select>
                  <ChevronRight size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-text-soft rotate-90 pointer-events-none"/>
                </div>
                <button type="submit" disabled={booking} className="btn-rose w-full justify-center py-3 text-sm disabled:opacity-60">
                  {booking ? (
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>
                      Booking…
                    </span>
                  ) : (
                    <><CalendarCheck size={14}/> Book Appointment</>
                  )}
                </button>
              </form>
            </div>

            {/* Column 3 — Contact Info */}
            <div className="space-y-4">
              {[
                { Icon: Phone,    title: 'Call Us',         lines: ['+91 98766 43210', 'Mon – Sun: 9:00 AM – 8:00 PM'], color: 'bg-sage-mist text-sage' },
                { Icon: Mail,     title: 'Email Us',        lines: ['hello@glowhaven.com', 'We reply within a few hours'], color: 'bg-rose-petal text-rose' },
                { Icon: Clock,    title: 'Working Hours',   lines: ['Mon – Sun: 9:00 AM – 8:00 PM', 'Women Only'], color: 'bg-gold-pale text-gold' },
                { Icon: MapPin,   title: 'Visit Our Sanctuary', lines: ['GlowHaven Spa & Salon', 'Bandra, Mumbai – 400050', 'Maharashtra, India'], link: 'Get Directions →', color: 'bg-violet-50 text-violet-500' },
              ].map(({ Icon, title, lines, link, color }, i) => (
                <div key={i} className="glass-panel p-5 flex items-start gap-4 hover:shadow-luxury transition-shadow duration-200">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${color}`}>
                    <Icon size={16}/>
                  </div>
                  <div>
                    <p className="font-sans text-sm font-semibold text-text-dark mb-1">{title}</p>
                    {lines.map((l, j) => (
                      <p key={j} className="font-sans text-xs text-text-soft leading-relaxed">{l}</p>
                    ))}
                    {link && <a href="#" className="font-sans text-xs text-rose hover:text-rose-light transition-colors mt-1 inline-block">{link}</a>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── MAP PLACEHOLDER ───────────────────────────────────── */}
      <section className="py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl overflow-hidden border border-rose-blush/30 relative h-72 bg-sage-mist/20">
            <div className="absolute inset-0 flex items-center justify-center flex-col gap-3">
              <div className="w-12 h-12 rounded-full bg-rose flex items-center justify-center shadow-glow">
                <MapPin size={22} className="text-white"/>
              </div>
              <div className="glass-panel px-5 py-3 text-center">
                <p className="font-sans text-sm font-semibold text-text-dark">GlowHaven Spa & Salon</p>
                <p className="font-sans text-xs text-text-soft">Bandra, Mumbai – 400050</p>
                <a href="https://maps.google.com" target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 mt-2 font-sans text-xs text-sage hover:text-sage-light transition-colors font-medium">
                  <MapPin size={11}/> Open in Google Maps
                </a>
              </div>
            </div>
            {/* Map grid lines for aesthetic */}
            <div className="absolute inset-0 opacity-10" style={{
              backgroundImage: 'linear-gradient(#3D5A47 1px, transparent 1px), linear-gradient(90deg, #3D5A47 1px, transparent 1px)',
              backgroundSize: '40px 40px',
            }}/>
          </div>
        </div>
      </section>

      {/* ── BOTTOM INFO ROW ───────────────────────────────────── */}
      <section className="py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-6">

          {/* WhatsApp */}
          <div className="glass-panel p-6">
            <h4 className="font-display text-lg font-semibold text-text-dark mb-2">Chat with Us on WhatsApp</h4>
            <p className="font-sans text-sm text-text-soft mb-4 leading-relaxed">
              Get quick support, service inquiries or appointment assistance.
            </p>
            <a href="https://wa.me/919876643210" target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#25D366] text-white rounded-full font-sans text-sm font-medium hover:bg-[#1ebe5d] transition-colors shadow-sm">
              <MessageCircle size={15}/> Chat on WhatsApp
            </a>
          </div>

          {/* Policies */}
          <div className="glass-panel p-6">
            <h4 className="font-display text-lg font-semibold text-text-dark mb-2">Appointment Policies</h4>
            <ul className="space-y-2">
              {[
                '24-hour notice required for rescheduling or cancellation.',
                'Late arrivals may result in shortened treatments.',
                'No-shows may be charged 50% of the service fee.',
                'Thank you for respecting our time and yours.',
              ].map((p, i) => (
                <li key={i} className="flex items-start gap-2 font-sans text-xs text-text-soft">
                  <Shield size={11} className="text-sage mt-0.5 shrink-0"/> {p}
                </li>
              ))}
            </ul>
            <a href="#" className="inline-flex items-center gap-1 font-sans text-xs text-rose hover:text-rose-light transition-colors mt-3 border border-rose-blush rounded-full px-3 py-1">
              View Full Policy
            </a>
          </div>

          {/* Women only */}
          <div className="glass-panel p-6">
            <div className="w-12 h-12 rounded-full bg-rose-petal flex items-center justify-center mb-3">
              <Shield size={20} className="text-rose"/>
            </div>
            <h4 className="font-display text-lg font-semibold text-text-dark mb-2">Women Only Sanctuary</h4>
            <p className="font-sans text-sm text-text-soft leading-relaxed">
              Your comfort and privacy are our top priority. A safe, serene space designed exclusively for you.
            </p>
          </div>
        </div>
      </section>

      {/* ── CTA BANNER ────────────────────────────────────────── */}
      <section className="py-12 mx-4 sm:mx-6 lg:mx-8 mb-8 rounded-3xl overflow-hidden relative">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=1200&q=80"
            alt="CTA" className="w-full h-full object-cover"/>
          <div className="absolute inset-0 bg-rose/75"/>
        </div>
        <div className="relative max-w-5xl mx-auto px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <p className="font-sans text-xs text-white/70 uppercase tracking-widest mb-2">Ready?</p>
            <h3 className="font-display text-3xl font-semibold text-white">Ready to relax, refresh & glow?</h3>
            <p className="font-sans text-sm text-white/80 mt-1">Book your appointment today and experience the GlowHaven difference.</p>
          </div>
          <button onClick={() => user ? navigate('/services') : setAuthOpen(true)}
            className="shrink-0 flex items-center gap-2 px-7 py-3.5 bg-white text-rose rounded-full font-sans text-sm font-medium hover:bg-cream hover:shadow-glow transition-all duration-300 hover:-translate-y-0.5">
            <CalendarCheck size={16}/> Schedule Your Visit
          </button>
        </div>
      </section>

      {/* ── TESTIMONIALS ──────────────────────────────────────── */}
      <section className="pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="section-label mb-2">Love From Our Haven</p>
          <h2 className="section-title mb-8">What Our Clients Say</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {TESTIMONIALS.map((t, i) => (
              <div key={i} className="glass-panel p-6">
                <p className="text-gold text-3xl font-display mb-3">"</p>
                <p className="font-body text-base text-text-mid italic mb-4 leading-relaxed">{t.text.slice(1,-1)}</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-rose-blush flex items-center justify-center font-display text-rose font-semibold">
                    {t.name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-sans text-sm font-medium text-text-dark">{t.name}</p>
                    <div className="flex gap-0.5 mt-0.5">
                      {Array.from({length:t.rating}).map((_,j) => <Star key={j} size={11} className="text-gold fill-gold"/>)}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} initialMode="login"/>
    </div>
  );
}
