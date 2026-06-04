import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, Star, ShoppingBag, Filter, ChevronDown, SlidersHorizontal, ArrowRight, Leaf, Shield, Award, Rabbit } from 'lucide-react';
import { api } from '../context/AuthContext';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import AuthModal from '../components/common/AuthModal';
import toast from 'react-hot-toast';
import { getProductImage } from '../config/pricing';

const CATEGORIES = ['All Products','Shampoo','Conditioner','Serums','Creams','Body Care','Hair Care'];
const CAT_MAP = { 'All Products': '', 'Shampoo': 'shampoo', 'Conditioner': 'conditioner', 'Serums': 'serum', 'Creams': 'cream', 'Body Care': 'body', 'Hair Care': 'hair_care' };
const CONCERNS = ['Dryness','Dullness','Frizz','Hair Fall','Sensitive Skin','Oily Skin'];
const SORT_OPTIONS = ['Best Selling','Price: Low to High','Price: High to Low','Newest','Top Rated'];

export default function ShopPage() {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const [authOpen, setAuthOpen] = useState(false);

  const [products, setProducts] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [activeTab, setActiveTab]   = useState('All Products');
  const [sortBy,    setSortBy]      = useState('Best Selling');
  const [wishlist,  setWishlist]    = useState([]);


  useEffect(() => {
    setLoading(true);
    const cat = CAT_MAP[activeTab];
    api.get(`/products${cat ? `?category=${cat}` : ''}`)
      .then(({ data }) => {
        let prods = data.products || [];
        if (sortBy === 'Price: Low to High') prods = [...prods].sort((a,b) => a.price - b.price);
        if (sortBy === 'Price: High to Low') prods = [...prods].sort((a,b) => b.price - a.price);
        if (sortBy === 'Top Rated') prods = [...prods].sort((a,b) => b.rating - a.rating);
        setProducts(prods);
        setLoading(false);
      });
  }, [activeTab, sortBy]);

  const toggleWishlist = async (productId) => {
    if (!user) { setAuthOpen(true); return; }
    try {
      const { data } = await api.post(`/products/${productId}/wishlist`);
      setWishlist(data.wishlist);
      toast.success('Wishlist updated ✨');
    } catch { toast.error('Please sign in'); }
  };

  const VALUES = [
    { Icon: Leaf, label: 'Clean Ingredients', sub: 'Carefully chosen, skin-loving' },
    { Icon: Heart, label: 'Women-Loved', sub: 'Crafted for women, by experts' },
    { Icon: Award, label: 'Salon-Grade', sub: 'Professional quality you can trust' },
    { Icon: Rabbit, label: 'Cruelty-Free', sub: 'Kind to you, kind to the planet' },
  ];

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
                Curated for Radiance
              </span>
            </div>
            <h1 style={{ fontFamily: "'Playfair Display',serif", fontWeight: 600, lineHeight: 1.03, marginBottom: 18, color: '#31483A' }}>
              <span style={{ display: 'block', fontSize: 'clamp(3.1rem,5vw,5.25rem)' }}>Our</span>
              <span style={{ display: 'block', fontSize: 'clamp(3.1rem,5vw,5.25rem)' }}>
                <em style={{ fontStyle: 'normal', color: '#C96F70' }}>Collection</em>
              </span>
            </h1>
            <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 15, lineHeight: 1.65, color: '#6F6760', marginBottom: 28, maxWidth: 445 }}>
              Curated with care, crafted for results. Explore our premium range of salon-grade products for radiant, healthy beauty.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <button
                onClick={() => document.getElementById('products-grid')?.scrollIntoView({ behavior: 'smooth' })}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '14px 26px', borderRadius: 10, background: '#31483A', color: '#fff', fontFamily: "'DM Sans',sans-serif", fontSize: 14, fontWeight: 600, border: 'none', cursor: 'pointer', transition: 'all 0.3s', boxShadow: '0 10px 22px rgba(49,72,58,0.14)' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 12px 28px rgba(49,72,58,0.28)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 10px 22px rgba(49,72,58,0.14)'; }}>
                <ShoppingBag size={15}/> Shop Now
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

      {/* ── TRUST BAR ─────────────────────────────────────────── */}
      <div className="border-y border-rose-blush/40 bg-white/60 py-4">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-2 lg:grid-cols-4 gap-4 divide-x divide-rose-blush/30">
          {VALUES.map(({ Icon, label, sub }, i) => (
            <div key={i} className="flex items-center gap-3 px-4">
              <div className="w-9 h-9 rounded-full bg-sage-mist flex items-center justify-center shrink-0">
                <Icon size={15} className="text-sage"/>
              </div>
              <div>
                <p className="font-sans text-xs font-medium text-text-dark">{label}</p>
                <p className="font-sans text-[10px] text-text-soft">{sub}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── PRODUCTS ──────────────────────────────────────────── */}
      <section id="products-grid" className="py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h2 className="section-title">Our Products</h2>
            <p className="section-sub">Salon-grade luxury, made for her.</p>
          </div>

          {/* Category tabs */}
          <div className="flex items-center justify-center gap-2 flex-wrap mb-8">
            {CATEGORIES.map(cat => (
              <button key={cat} onClick={() => setActiveTab(cat)}
                className={`tab-btn ${activeTab === cat ? 'tab-btn-active' : 'tab-btn-inactive'}`}>
                {cat}
              </button>
            ))}
          </div>

          <div className="flex flex-col lg:flex-row gap-8">
            {/* Sidebar filters */}
            <aside className="lg:w-52 shrink-0 space-y-6">
              <div>
                <p className="font-sans text-xs font-medium text-text-soft uppercase tracking-widest mb-3">Filter By</p>
                <div>
                  <button className="flex items-center justify-between w-full font-sans text-sm text-text-dark font-medium mb-2">
                    Categories <ChevronDown size={14}/>
                  </button>
                  {CATEGORIES.map(cat => (
                    <label key={cat} className="flex items-center gap-2 py-1 cursor-pointer group">
                      <input type="checkbox" checked={activeTab === cat} onChange={() => setActiveTab(cat)}
                        className="rounded border-rose-blush accent-rose"/>
                      <span className={`font-sans text-xs group-hover:text-sage transition-colors ${activeTab===cat ? 'text-sage font-medium' : 'text-text-soft'}`}>{cat}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <button className="flex items-center justify-between w-full font-sans text-sm text-text-dark font-medium mb-2">
                  Concerns <ChevronDown size={14}/>
                </button>
                {CONCERNS.map(c => (
                  <label key={c} className="flex items-center gap-2 py-1 cursor-pointer">
                    <input type="checkbox" className="rounded border-rose-blush accent-rose"/>
                    <span className="font-sans text-xs text-text-soft hover:text-sage transition-colors">{c}</span>
                  </label>
                ))}
              </div>
              <div>
                <button className="flex items-center justify-between w-full font-sans text-sm text-text-dark font-medium mb-2">
                  Price Range <ChevronDown size={14}/>
                </button>
                <input type="range" min="0" max="5000" defaultValue="5000"
                  className="w-full accent-rose h-1"/>
                <div className="flex justify-between font-sans text-[10px] text-text-soft mt-1">
                  <span>PKR 0</span><span>PKR 5,000+</span>
                </div>
              </div>
            </aside>

            {/* Grid */}
            <div className="flex-1">
              <div className="flex items-center justify-between mb-5">
                <p className="font-sans text-xs text-text-soft">Showing 1–{products.length} of {products.length} products</p>
                <div className="flex items-center gap-2">
                  <span className="font-sans text-xs text-text-soft">Sort by:</span>
                  <select value={sortBy} onChange={e => setSortBy(e.target.value)}
                    className="font-sans text-xs text-text-dark border border-rose-blush rounded-lg px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-rose/30 bg-white">
                    {SORT_OPTIONS.map(o => <option key={o}>{o}</option>)}
                  </select>
                </div>
              </div>

              {loading ? (
                <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5">
                  {Array.from({length:8}).map((_,i) => <div key={i} className="rounded-2xl skeleton h-72"/>)}
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5">
                  {(products.length > 0 ? products : Array.from({length:12})).map((prod, i) => (
                    <div key={i} className="card group animate-fade-up" style={{ animationDelay:`${i*50}ms`, animationFillMode:'both' }}>
                      <div className="relative overflow-hidden">
                        <img src={prod?.image || getProductImage(prod?.name)}
                          alt={prod?.name || 'Product'} className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-500"/>
                        <button onClick={() => prod && toggleWishlist(prod._id)}
                          className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center shadow-sm transition-all hover:scale-110">
                          <Heart size={13} className={wishlist.includes(prod?._id) ? 'text-rose fill-rose' : 'text-rose/50'}/>
                        </button>
                        {prod?.badge && <div className="absolute top-2.5 left-2.5 badge-rose">{prod.badge}</div>}
                      </div>
                      <div className="p-3.5">
                        <p className="font-sans text-xs font-medium text-text-dark line-clamp-1">{prod?.name || 'GlowHaven Product'}</p>
                        <div className="flex items-center gap-1 my-1">
                          {Array.from({length:5}).map((_,j) => (
                            <Star key={j} size={10} className={j < Math.round(prod?.rating || 5) ? 'text-gold fill-gold' : 'text-gold/20'}/>
                          ))}
                          <span className="font-sans text-[10px] text-text-soft ml-0.5">({prod?.totalReviews || 0})</span>
                        </div>
                        <p className="font-display text-sm font-semibold text-sage">PKR {(prod?.price || 1450).toLocaleString()}</p>
                        <button onClick={() => prod && addToCart(prod)}
                          className="mt-2.5 w-full py-2 font-sans text-xs font-medium text-white bg-sage rounded-xl hover:bg-sage-light transition-colors duration-200 flex items-center justify-center gap-1.5">
                          <ShoppingBag size={12}/> Add to Bag
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── FEATURED COLLECTION BANNER ────────────────────────── */}
      <section className="py-6 bg-cream-dark/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-cream-deep overflow-hidden grid md:grid-cols-2 gap-8 p-10">
            <div>
              <p className="section-label mb-2">Featured Collection</p>
              <h3 className="font-display text-3xl font-semibold text-text-dark mb-3">The Glow Ritual Collection</h3>
              <p className="font-sans text-sm text-text-soft mb-5 leading-relaxed">
                A handpicked ritual of our best-loved essentials designed to nourish, restore & glow.
              </p>
              <Link to="/shop" className="btn-rose gap-2 text-sm">
                Explore Collection <ArrowRight size={14}/>
              </Link>
            </div>
            <div className="flex flex-col justify-center gap-3">
              {[
                { Icon: Leaf, text: 'Nourish. Restore. Glow. Complete care for your hair, skin & self-care rituals.' },
                { Icon: Award, text: 'Salon-Grade Quality — Trusted by experts, loved by women.' },
                { Icon: Shield, text: 'Clean & Conscious — Safe, effective & made with clean ingredients.' },
              ].map(({ Icon, text }, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-sage-mist flex items-center justify-center shrink-0">
                    <Icon size={14} className="text-sage"/>
                  </div>
                  <p className="font-sans text-sm text-text-mid">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} initialMode="login"/>
    </div>
  );
}
