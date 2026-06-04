import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check, X, Sparkles, Star, ChevronDown, ChevronUp, ArrowRight, CalendarCheck, ShoppingBag, Gift, Crown, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import AuthModal from '../components/common/AuthModal';
import MembershipCheckoutModal from '../components/common/MembershipCheckoutModal';
import { MEMBERSHIP_PLANS } from '../config/pricing';

const PLANS = [
  { ...MEMBERSHIP_PLANS.blush, color: 'border-rose-blush', btnClass: 'btn-outline-rose' },
  { ...MEMBERSHIP_PLANS.glow,  color: 'border-rose bg-rose/5', btnClass: 'btn-rose' },
  { ...MEMBERSHIP_PLANS.haven, color: 'border-sage-mist', btnClass: 'btn-outline' },
];

const COMPARISON = [
  { feature:'Facials', blush:'1 per month', glow:'2 per month', haven:'2 per month' },
  { feature:'Massage', blush:'1 (60 min)', glow:'1 (60 min)', haven:'2 (60 min)' },
  { feature:'Hair Services', blush:'—', glow:'Hair Spa / Haircut', haven:'Hair Services' },
  { feature:'Product Discount', blush:'10%', glow:'15%', haven:'20%' },
  { feature:'Priority Booking', blush:'—', glow:true, haven:true },
  { feature:'Loyalty Points', blush:'1 / PKR 100', glow:'2 / PKR 100', haven:'3 / PKR 100' },
  { feature:'Member-Only Offers', blush:true, glow:true, haven:true },
  { feature:'Birthday Surprise', blush:'—', glow:'Yes', haven:'Yes + Gift' },
  { feature:'Pause / Cancel Anytime', blush:true, glow:true, haven:true },
];

const FAQS = [
  ['Can I cancel or pause my membership?', 'Yes! You can cancel or pause your membership anytime from your dashboard with no cancellation fees.'],
  ['How do I earn and redeem points?', 'Earn points on every visit and purchase. Redeem them as discounts — 100 points = PKR 50 off.'],
  ['Are the memberships transferable?', 'Memberships are personal and non-transferable. They are valid for the registered member only.'],
  ['Do memberships include products?', 'Memberships include product discounts (10–20% depending on tier), not free products.'],
];

const PERKS = [
  { Icon: Gift, label: 'Loyalty Rewards', sub: 'Earn points on every visit and redeem on treatments, products, and more.', link: 'Learn More →' },
  { Icon: CalendarCheck, label: 'Priority Booking', sub: 'Be the first to book your favourite treatments and preferred therapists.', link: 'Learn More →' },
  { Icon: ShoppingBag, label: 'Product Discounts', sub: 'Enjoy up to 20% off on our premium skincare and beauty products.', link: 'Learn More →' },
  { Icon: Crown, label: 'Exclusive Perks', sub: 'Invitations to special events, members-only offers, and seasonal surprises.', link: 'Learn More →' },
];

const TESTIMONIALS = [
  { name: 'Anaya S.', text: '"GlowHaven is my happy place! The membership makes self-care so easy and rewarding."', rating: 5 },
  { name: 'Meera K.', text: '"I love the priority booking and exclusive offers. Totally worth it for every woman!"', rating: 5 },
  { name: 'Priyanka T.', text: '"The ambiance, the staff, the treatments—everything is just exceptional."', rating: 5 },
];

export default function MembershipPage() {
  const { user }         = useAuth();
  const navigate         = useNavigate();
  const [authOpen,        setAuthOpen]        = useState(false);
  const [openFaq,         setOpenFaq]         = useState(null);
  const [checkoutPlan,    setCheckoutPlan]    = useState(null);
  const [pendingPlanKey,  setPendingPlanKey]  = useState(null);

  const openCheckout = (plan) => {
    if (!user) {
      setPendingPlanKey(plan.key);
      setAuthOpen(true);
    } else if (user.role === 'admin' || user.role === 'staff') {
      toast.error(`${user.role === 'admin' ? 'Admin' : 'Staff'} accounts cannot purchase memberships.`);
    } else {
      setCheckoutPlan(plan);
    }
  };

  const renderCell = (val) => {
    if (val === true) return <Check size={16} className="text-sage mx-auto"/>;
    if (val === '—')  return <X size={14} className="text-text-soft/40 mx-auto"/>;
    return <span className="font-sans text-xs text-text-mid">{val}</span>;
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
                More Glow, More You
              </span>
            </div>
            <h1 style={{ fontFamily: "'Playfair Display',serif", fontWeight: 600, lineHeight: 1.03, marginBottom: 18, color: '#31483A' }}>
              <span style={{ display: 'block', fontSize: 'clamp(3.1rem,5vw,5.25rem)' }}>Membership</span>
              <span style={{ display: 'block', fontSize: 'clamp(3.1rem,5vw,5.25rem)' }}>
                &amp;{' '}<em style={{ fontStyle: 'normal', color: '#C96F70' }}>Rewards</em>
              </span>
            </h1>
            <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 15, lineHeight: 1.65, color: '#6F6760', marginBottom: 28, maxWidth: 445 }}>
              Because self-care is better with exclusive privileges. Join our membership program and enjoy premium treatments, special savings, and personalized care every month.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <button
                onClick={() => openCheckout(PLANS[1])}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '14px 26px', borderRadius: 10, background: '#31483A', color: '#fff', fontFamily: "'DM Sans',sans-serif", fontSize: 14, fontWeight: 600, border: 'none', cursor: 'pointer', transition: 'all 0.3s', boxShadow: '0 10px 22px rgba(49,72,58,0.14)' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 12px 28px rgba(49,72,58,0.28)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 10px 22px rgba(49,72,58,0.14)'; }}>
                <Sparkles size={15}/> Join Now
              </button>
              <button
                onClick={() => document.getElementById('plans')?.scrollIntoView({ behavior: 'smooth' })}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '14px 26px', borderRadius: 10, background: '#D76F6F', color: '#fff', fontFamily: "'DM Sans',sans-serif", fontSize: 14, fontWeight: 600, border: 'none', cursor: 'pointer', transition: 'all 0.3s', boxShadow: '0 10px 22px rgba(215,111,111,0.16)' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 12px 28px rgba(215,111,111,0.3)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 10px 22px rgba(215,111,111,0.16)'; }}>
                <ArrowRight size={15}/> Explore Benefits
              </button>
            </div>
          </div>
        </div>
        <img src="/assets/decor/wave-lines.png" alt=""
          style={{ position: 'absolute', bottom: 0, left: '22%', width: '78%', opacity: 0.25, pointerEvents: 'none', userSelect: 'none', zIndex: 2 }}
        />
      </section>

      {/* ── PLANS ─────────────────────────────────────────────── */}
      <section id="plans" className="py-16 bg-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="section-label text-center mb-2">Choose Your Plan</p>
          <div className="divider-ornament max-w-[120px] mx-auto mb-10"/>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 items-start">
            {PLANS.map((plan) => (
              <div key={plan.name}
                className={`relative rounded-3xl border-2 p-7 transition-all duration-300 hover:shadow-luxury hover:-translate-y-1 ${plan.color}`}>
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-rose text-white text-[10px] font-sans font-medium px-4 py-1 rounded-full shadow-sm">
                    MOST LOVED
                  </div>
                )}
                <div className="text-3xl mb-2">{plan.icon}</div>
                <h3 className="font-display text-2xl font-semibold text-text-dark">{plan.name}</h3>
                <p className="font-sans text-xs text-text-soft mb-3">{plan.tagline}</p>
                <p className="font-display text-3xl font-bold text-sage mb-5">
                  PKR {plan.price.toLocaleString()}
                  <span className="font-sans text-sm font-normal text-text-soft"> / month</span>
                </p>
                <ul className="space-y-2 mb-6">
                  {plan.perks.map((p, i) => (
                    <li key={i} className="flex items-start gap-2 font-sans text-sm text-text-mid">
                      <Check size={14} className="text-sage shrink-0 mt-0.5"/> {p}
                    </li>
                  ))}
                </ul>
                <button onClick={() => openCheckout(plan)}
                  className={`w-full justify-center py-2.5 text-sm ${plan.btnClass}`}>
                  Join {plan.name}
                </button>
              </div>
            ))}

            {/* Info card */}
            <div className="rounded-3xl border-2 border-cream-deep bg-cream-dark/50 p-7 space-y-4">
              {[
                { Icon: CalendarCheck, label: 'Flexible & Easy', sub: 'Cancel or pause anytime.' },
                { Icon: Sparkles, label: 'Women Only', sub: 'Your safe, private sanctuary.' },
                { Icon: Star, label: 'Personalized Care', sub: 'Tailored experiences, just for you.' },
                { Icon: Gift, label: 'Exclusive Rewards', sub: 'The more you glow, the more you earn.' },
              ].map(({ Icon, label, sub }, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-sage-mist flex items-center justify-center shrink-0">
                    <Icon size={14} className="text-sage"/>
                  </div>
                  <div>
                    <p className="font-sans text-sm font-medium text-text-dark">{label}</p>
                    <p className="font-sans text-xs text-text-soft">{sub}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── COMPARISON TABLE ──────────────────────────────────── */}
      <section className="py-12 bg-cream-dark/30">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="section-label text-center mb-8">Plan Comparison</p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-rose-blush/30">
                  <th className="text-left py-3 font-sans text-xs font-medium text-text-soft uppercase tracking-wider w-1/3">Features</th>
                  {PLANS.map((plan) => (
                    <th key={plan.name} className="text-center py-3 px-3">
                      <p className="font-display text-base font-semibold text-text-dark">{plan.name}</p>
                      <p className="font-sans text-[10px] text-text-soft">PKR {plan.price.toLocaleString()} / mo</p>
                      {plan.popular && <span className="badge-rose mt-1 inline-block">MOST LOVED</span>}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {COMPARISON.map(({ feature, blush, glow, haven }, i) => (
                  <tr key={i} className={`border-b border-rose-blush/20 ${i%2===0 ? '' : 'bg-cream-dark/30'}`}>
                    <td className="py-3 font-sans text-sm text-text-mid">{feature}</td>
                    <td className="py-3 px-3 text-center">{renderCell(blush)}</td>
                    <td className="py-3 px-3 text-center bg-rose/3">{renderCell(glow)}</td>
                    <td className="py-3 px-3 text-center">{renderCell(haven)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ── PERKS ─────────────────────────────────────────────── */}
      <section className="py-14 bg-cream">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {PERKS.map(({ Icon, label, sub, link }, i) => (
              <div key={i} className="text-center group">
                <div className="w-12 h-12 rounded-full bg-sage-mist flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform duration-200">
                  <Icon size={20} className="text-sage"/>
                </div>
                <p className="font-sans text-xs font-medium tracking-wider uppercase text-text-soft mb-2">{label}</p>
                <p className="font-sans text-sm text-text-mid mb-2">{sub}</p>
                <a href="#" className="font-sans text-xs text-rose hover:text-rose-light transition-colors">{link}</a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS + FAQ ────────────────────────────────── */}
      <section className="py-14 bg-cream-dark/30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-12">
          <div>
            <p className="section-label mb-5">What Our Members Say</p>
            <div className="space-y-4">
              {TESTIMONIALS.map((t, i) => (
                <div key={i} className="glass-panel p-5">
                  <p className="text-gold text-2xl font-display mb-2">"</p>
                  <p className="font-body text-sm text-text-mid italic mb-3">{t.text.slice(1,-1)}</p>
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-rose-blush flex items-center justify-center font-display text-rose text-sm font-semibold">
                      {t.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-sans text-xs font-medium text-text-dark">{t.name}</p>
                      <div className="flex gap-0.5">{Array.from({length:t.rating}).map((_,j) => <Star key={j} size={9} className="text-gold fill-gold"/>)}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <p className="section-label mb-5">Frequently Asked Questions</p>
            <div className="space-y-3">
              {FAQS.map(([q, a], i) => (
                <div key={i} className="glass-panel overflow-hidden">
                  <button onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    className="w-full flex items-center justify-between p-4 text-left">
                    <span className="font-sans text-sm font-medium text-text-dark">{q}</span>
                    {openFaq === i ? <ChevronUp size={15} className="text-text-soft shrink-0"/> : <ChevronDown size={15} className="text-text-soft shrink-0"/>}
                  </button>
                  {openFaq === i && (
                    <div className="px-4 pb-4">
                      <p className="font-sans text-sm text-text-soft leading-relaxed">{a}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA BANNER ────────────────────────────────────────── */}
      <section className="py-14 bg-cream relative overflow-hidden">
        <div className="absolute inset-0 bg-cream-dark/40 rounded-none"/>
        <div className="absolute right-0 top-0 w-1/3 h-full opacity-20">
          <img src="https://images.unsplash.com/photo-1600334129128-685c5582fd35?w=600&q=80" alt="" className="w-full h-full object-cover"/>
        </div>
        <div className="relative max-w-3xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <p className="font-sans text-xs text-text-soft uppercase tracking-wider mb-2">Start Your Journey</p>
            <h3 className="font-display text-3xl font-semibold text-text-dark">Your Glow Journey Starts Here</h3>
            <p className="font-sans text-sm text-text-soft mt-2">Join today and enjoy a world of beauty, care, and exclusive rewards.</p>
          </div>
          <button onClick={() => openCheckout(PLANS[1])} className="shrink-0 btn-sage px-8 py-3.5 text-sm">
            Join Now <ArrowRight size={14}/>
          </button>
        </div>
      </section>

      <AuthModal
        isOpen={authOpen}
        onClose={() => { setAuthOpen(false); setPendingPlanKey(null); }}
        initialMode="register"
        message="Create an account to join your membership"
        onSuccess={(u) => {
          setAuthOpen(false);
          if (u.role === 'admin') { navigate('/admin'); return; }
          if (u.role === 'staff') { navigate('/staff'); return; }
          const plan = PLANS.find(p => p.key === pendingPlanKey);
          if (plan) setCheckoutPlan(plan);
          setPendingPlanKey(null);
        }}
      />
      <MembershipCheckoutModal
        plan={checkoutPlan}
        isOpen={!!checkoutPlan}
        onClose={() => setCheckoutPlan(null)}
      />
    </div>
  );
}
