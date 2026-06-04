import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CalendarCheck, ShoppingBag, Star, Sparkles, MapPin, Package,
  XCircle, Crown, Gift, ChevronRight, User, Lock, Phone, Mail,
  ArrowRight, Check, TrendingUp,
} from 'lucide-react';
import { api } from '../context/AuthContext';
import { useAuth } from '../context/AuthContext';
import { MEMBERSHIP_PLANS } from '../config/pricing';
import toast from 'react-hot-toast';

const STATUS_COLORS = {
  pending:     'bg-amber-50 text-amber-600 border-amber-200',
  confirmed:   'bg-sage-mist text-sage border-sage-mist',
  in_progress: 'bg-blue-50 text-blue-600 border-blue-200',
  completed:   'bg-green-50 text-green-600 border-green-200',
  cancelled:   'bg-red-50 text-red-500 border-red-200',
  processing:  'bg-blue-50 text-blue-600 border-blue-200',
  shipped:     'bg-violet-50 text-violet-600 border-violet-200',
  delivered:   'bg-green-50 text-green-600 border-green-200',
};

const TIER_COLORS = {
  Bronze:   { text: 'text-amber-700',   bg: 'bg-amber-50',   border: 'border-amber-200'  },
  Silver:   { text: 'text-slate-600',   bg: 'bg-slate-50',   border: 'border-slate-200'  },
  Gold:     { text: 'text-gold',        bg: 'bg-gold-pale',  border: 'border-gold/30'    },
  Platinum: { text: 'text-violet-600',  bg: 'bg-violet-50',  border: 'border-violet-200' },
};

const PLANS_LIST = [
  { ...MEMBERSHIP_PLANS.blush, btnClass: 'btn-outline-rose' },
  { ...MEMBERSHIP_PLANS.glow,  btnClass: 'btn-rose', popular: true },
  { ...MEMBERSHIP_PLANS.haven, btnClass: 'btn-outline' },
];

const TABS = [
  { key: 'overview',     label: 'Overview'       },
  { key: 'appointments', label: 'Appointments'   },
  { key: 'orders',       label: 'Orders'         },
  { key: 'loyalty',      label: 'Loyalty Points' },
  { key: 'membership',   label: 'Membership'     },
  { key: 'profile',      label: 'My Profile'     },
];

export default function DashboardPage() {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('overview');

  // Redirect non-customer roles to their own panels
  useEffect(() => {
    if (user?.role === 'admin') navigate('/admin', { replace: true });
    else if (user?.role === 'staff') navigate('/staff', { replace: true });
  }, [user]);

  const [appointments, setAppointments] = useState([]);
  const [orders,       setOrders]       = useState([]);
  const [loyalty,      setLoyalty]      = useState(null);
  const [membership,   setMembership]   = useState(null);
  const [loading,      setLoading]      = useState(true);

  const [profileData, setProfileData] = useState({ firstName: '', lastName: '', phone: '', email: '' });
  const [pwData,      setPwData]      = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [saving,      setSaving]      = useState(false);

  const [redeemAmt,      setRedeemAmt]      = useState(200);
  const [redeeming,      setRedeeming]      = useState(false);
  const [confirmDismiss, setConfirmDismiss] = useState(null);

  useEffect(() => {
    setProfileData({
      firstName: user?.firstName || '',
      lastName:  user?.lastName  || '',
      phone:     user?.phone     || '',
      email:     user?.email     || '',
    });
  }, [user]);

  useEffect(() => {
    Promise.all([
      api.get('/appointments/my'),
      api.get('/orders/my'),
      api.get('/loyalty/my').catch(() => ({ data: null })),
      api.get('/memberships/my').catch(() => ({ data: null })),
    ]).then(([aRes, oRes, lRes, mRes]) => {
      setAppointments(aRes.data.appointments || []);
      setOrders(oRes.data.orders || []);
      setLoyalty(lRes.data);
      setMembership(mRes.data);
    }).finally(() => setLoading(false));
  }, []);

  const handleCancel = async (id) => {
    try {
      await api.patch(`/appointments/${id}/cancel`);
      setAppointments(prev => prev.map(a => a._id === id ? { ...a, status: 'cancelled' } : a));
      toast.success('Appointment cancelled.');
    } catch { toast.error('Failed to cancel.'); }
  };

  const handleDismiss = async (id) => {
    setAppointments(prev => prev.filter(a => a._id !== id));
    setConfirmDismiss(null);
    try {
      await api.patch(`/appointments/${id}/dismiss`);
    } catch { /* silently fail — already removed from view */ }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/auth/update-profile', profileData);
      await refreshUser();
      toast.success('Profile updated ✓');
    } catch { toast.error('Failed to update profile.'); }
    finally { setSaving(false); }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (pwData.newPassword !== pwData.confirmPassword) { toast.error('Passwords do not match.'); return; }
    if (pwData.newPassword.length < 6) { toast.error('Password must be at least 6 characters.'); return; }
    setSaving(true);
    try {
      await api.put('/auth/change-password', { currentPassword: pwData.currentPassword, newPassword: pwData.newPassword });
      setPwData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      toast.success('Password changed ✓');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to change password.'); }
    finally { setSaving(false); }
  };

  const handleRedeem = async () => {
    setRedeeming(true);
    try {
      const { data } = await api.post('/loyalty/redeem', { points: redeemAmt });
      setLoyalty(prev => ({ ...prev, points: data.newBalance }));
      await refreshUser();
      toast.success(`Redeemed ${redeemAmt} points! ✨`);
    } catch (err) { toast.error(err.response?.data?.message || 'Redeem failed.'); }
    finally { setRedeeming(false); }
  };

  const handleSubscribe = async (plan) => {
    try {
      await api.post('/memberships/subscribe', { plan });
      const mRes = await api.get('/memberships/my');
      setMembership(mRes.data);
      await refreshUser();
      toast.success(`Welcome to ${plan} membership! 🌸`);
    } catch (err) { toast.error(err.response?.data?.message || 'Subscription failed.'); }
  };

  const handleCancelMembership = async () => {
    if (!confirm('Cancel your membership? Benefits continue until your next billing date.')) return;
    try {
      await api.post('/memberships/cancel');
      const mRes = await api.get('/memberships/my');
      setMembership(mRes.data);
      await refreshUser();
      toast.success('Membership cancelled.');
    } catch { toast.error('Failed to cancel membership.'); }
  };

  const upcoming = appointments.filter(a => !['cancelled', 'completed'].includes(a.status));
  const tierColor = TIER_COLORS[loyalty?.tier] || TIER_COLORS.Bronze;

  if (loading) return (
    <div className="min-h-screen bg-cream flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-rose/30 border-t-rose rounded-full animate-spin"/>
    </div>
  );

  return (
    <div className="min-h-screen bg-cream pt-8 pb-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <p className="section-label mb-1">My Account</p>
            <h1 className="font-display text-3xl font-semibold text-text-dark">
              Hello, {user?.firstName} ✨
            </h1>
            <p className="font-sans text-sm text-text-soft mt-1">Welcome back to your sanctuary.</p>
          </div>
          <Link to="/services" className="btn-sage text-sm hidden sm:flex">
            <CalendarCheck size={14}/> Book Again
          </Link>
        </div>

        {/* Stat strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Appointments', value: appointments.length,    Icon: CalendarCheck, color: 'text-rose'        },
            { label: 'Orders',       value: orders.length,          Icon: ShoppingBag,   color: 'text-sage'        },
            { label: 'Loyalty Pts',  value: user?.loyaltyPoints||0, Icon: Sparkles,      color: 'text-gold'        },
            { label: 'Membership',   value: user?.membershipTier === 'none' ? 'Free' : user?.membershipTier,
                                           Icon: Crown,             color: 'text-violet-500' },
          ].map(({ label, value, Icon, color }) => (
            <div key={label} className="glass-panel p-5 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-cream-dark flex items-center justify-center shrink-0">
                <Icon size={18} className={color}/>
              </div>
              <div>
                <p className="font-display text-xl font-bold text-text-dark capitalize">{value}</p>
                <p className="font-sans text-xs text-text-soft">{label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Tab bar */}
        <div className="flex gap-0 overflow-x-auto mb-7 border-b border-rose-blush/30">
          {TABS.map(({ key, label }) => (
            <button key={key} onClick={() => setTab(key)}
              className={`px-4 py-2.5 font-sans text-sm font-medium border-b-2 -mb-px whitespace-nowrap transition-all duration-200 ${
                tab === key ? 'border-rose text-rose' : 'border-transparent text-text-soft hover:text-sage'
              }`}>
              {label}
            </button>
          ))}
        </div>

        {/* ── OVERVIEW ──────────────────────────────────────── */}
        {tab === 'overview' && (
          <div className="space-y-6">
            {upcoming.length > 0 && (
              <div className="glass-panel p-5">
                <p className="font-sans text-xs font-medium text-text-soft uppercase tracking-widest mb-3">Next Appointment</p>
                {(() => {
                  const a = upcoming[0];
                  return (
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-xl bg-rose-petal flex items-center justify-center shrink-0">
                        <Sparkles size={22} className="text-rose"/>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-sans text-sm font-semibold text-text-dark">{a.service?.name}</p>
                        <p className="font-sans text-xs text-text-soft mt-0.5">
                          {a.appointmentDate
                            ? new Date(a.appointmentDate).toLocaleDateString('en-PK', { weekday:'short', month:'short', day:'numeric' })
                            : '—'} · {a.timeSlot}
                        </p>
                      </div>
                      <span className={`text-[10px] font-sans font-medium px-2.5 py-1 rounded-full border capitalize ${STATUS_COLORS[a.status] || ''}`}>
                        {a.status?.replace('_',' ')}
                      </span>
                    </div>
                  );
                })()}
              </div>
            )}

            <div className="grid lg:grid-cols-2 gap-6">
              {loyalty && (
                <div className="glass-panel p-5">
                  <div className="flex items-center justify-between mb-3">
                    <p className="font-sans text-xs font-medium text-text-soft uppercase tracking-widest">Loyalty Points</p>
                    <span className={`text-[10px] font-sans font-bold px-2.5 py-1 rounded-full border ${tierColor.text} ${tierColor.bg} ${tierColor.border}`}>
                      {loyalty.tier}
                    </span>
                  </div>
                  <p className="font-display text-3xl font-bold text-gold mb-1">{loyalty.points?.toLocaleString()}</p>
                  <p className="font-sans text-xs text-text-soft mb-3">
                    {loyalty.nextTierPoints > 0
                      ? `${loyalty.nextTierPoints?.toLocaleString()} pts to ${loyalty.nextTierName}`
                      : 'Platinum — you have reached the top tier 🌟'}
                  </p>
                  <div className="w-full h-1.5 bg-cream-dark rounded-full overflow-hidden mb-3">
                    <div className="h-full bg-gold rounded-full transition-all duration-700"
                      style={{ width: `${Math.min(100, loyalty.progressPct || 0)}%` }}/>
                  </div>
                  <button onClick={() => setTab('loyalty')} className="font-sans text-xs text-rose flex items-center gap-1 hover:gap-2 transition-all">
                    Redeem points <ChevronRight size={12}/>
                  </button>
                </div>
              )}

              {membership && (
                <div className="glass-panel p-5">
                  <div className="flex items-center justify-between mb-3">
                    <p className="font-sans text-xs font-medium text-text-soft uppercase tracking-widest">Membership</p>
                    {membership.tier !== 'none' && <span className="badge-rose capitalize">{membership.tier}</span>}
                  </div>
                  {membership.tier === 'none' ? (
                    <>
                      <p className="font-display text-lg font-semibold text-text-dark mb-1">Free Plan</p>
                      <p className="font-sans text-xs text-text-soft mb-4">Upgrade for exclusive benefits and priority booking.</p>
                      <button onClick={() => setTab('membership')} className="btn-rose text-sm py-2">
                        Explore Plans <ArrowRight size={12}/>
                      </button>
                    </>
                  ) : (
                    <>
                      <p className="font-display text-lg font-semibold text-text-dark capitalize mb-1">{membership.tier} Member</p>
                      {membership.expiresAt && (
                        <p className="font-sans text-xs text-text-soft mb-3">
                          Valid until {new Date(membership.expiresAt).toLocaleDateString()}
                        </p>
                      )}
                      <button onClick={() => setTab('membership')} className="font-sans text-xs text-rose flex items-center gap-1 hover:gap-2 transition-all">
                        Manage membership <ChevronRight size={12}/>
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>

            {orders.length > 0 && (
              <div className="glass-panel p-5">
                <div className="flex items-center justify-between mb-4">
                  <p className="font-sans text-xs font-medium text-text-soft uppercase tracking-widest">Recent Orders</p>
                  <button onClick={() => setTab('orders')} className="font-sans text-xs text-rose hover:text-rose/80">View all →</button>
                </div>
                <div className="space-y-2">
                  {orders.slice(0, 3).map(o => (
                    <div key={o._id} className="flex items-center justify-between py-2 border-b border-rose-blush/20 last:border-0">
                      <div>
                        <p className="font-sans text-xs font-medium text-text-dark">#{o._id?.slice(-8).toUpperCase()}</p>
                        <p className="font-sans text-[10px] text-text-soft">{o.items?.length} item(s) · {new Date(o.createdAt).toLocaleDateString()}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <p className="font-display text-sm font-semibold text-sage">PKR {o.totalAmount?.toLocaleString()}</p>
                        <span className={`text-[10px] font-sans font-medium px-2 py-0.5 rounded-full border capitalize ${STATUS_COLORS[o.status] || ''}`}>{o.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'Book Service',  Icon: CalendarCheck, action: () => navigate('/services'),   color: 'text-rose'        },
                { label: 'Shop Now',      Icon: ShoppingBag,   action: () => navigate('/shop'),       color: 'text-sage'        },
                { label: 'Membership',    Icon: Crown,          action: () => setTab('membership'),   color: 'text-violet-500'  },
                { label: 'Edit Profile',  Icon: User,           action: () => setTab('profile'),      color: 'text-gold'        },
              ].map(({ label, Icon, action, color }) => (
                <button key={label} onClick={action}
                  className="glass-panel p-4 flex flex-col items-center gap-2 hover:-translate-y-0.5 transition-transform duration-200">
                  <Icon size={20} className={color}/>
                  <p className="font-sans text-xs text-text-mid">{label}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ── APPOINTMENTS ──────────────────────────────────── */}
        {tab === 'appointments' && (
          <div className="space-y-4">
            {appointments.length === 0 ? (
              <div className="text-center py-16">
                <CalendarCheck size={40} className="text-rose/30 mx-auto mb-3"/>
                <p className="font-display text-lg text-text-soft mb-1">No appointments yet</p>
                <p className="font-sans text-sm text-text-soft mb-5">Book your first service and begin your glow journey.</p>
                <Link to="/services" className="btn-sage text-sm inline-flex">Book Your First Service</Link>
              </div>
            ) : appointments.map(appt => (
              <div key={appt._id} className="glass-panel p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex gap-4 flex-1 min-w-0">
                    <div className="w-14 h-14 rounded-xl bg-rose-petal flex items-center justify-center shrink-0">
                      <Sparkles size={20} className="text-rose"/>
                    </div>
                    <div className="min-w-0">
                      <p className="font-sans text-sm font-semibold text-text-dark">{appt.service?.name}</p>
                      <p className="font-sans text-xs text-text-soft capitalize">{appt.service?.category} · {appt.service?.duration} min</p>
                      <div className="flex flex-wrap gap-3 mt-2 text-xs font-sans text-text-soft">
                        <span className="flex items-center gap-1">
                          <CalendarCheck size={11}/>
                          {appt.appointmentDate ? new Date(appt.appointmentDate).toLocaleDateString() : '—'} · {appt.timeSlot}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin size={11}/>
                          {appt.locationType === 'home_visit' ? 'Home Visit' : 'In Salon'}
                        </span>
                        <span className="font-semibold text-sage">PKR {appt.totalPrice?.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-sans font-medium px-2.5 py-1 rounded-full border capitalize ${STATUS_COLORS[appt.status] || 'bg-cream-dark text-text-soft'}`}>
                        {appt.status?.replace('_', ' ')}
                      </span>
                      {appt.status === 'cancelled' && (
                        confirmDismiss === appt._id ? (
                          <span className="flex items-center gap-1 font-sans text-[10px]">
                            <span className="text-text-soft">Remove?</span>
                            <button onClick={() => handleDismiss(appt._id)}
                              className="font-medium text-rose hover:text-rose/80 transition-colors">Yes</button>
                            <span className="text-text-soft/40">/</span>
                            <button onClick={() => setConfirmDismiss(null)}
                              className="text-text-soft hover:text-text-mid transition-colors">No</button>
                          </span>
                        ) : (
                          <button onClick={() => setConfirmDismiss(appt._id)}
                            className="font-sans text-[10px] flex items-center gap-0.5 transition-colors"
                            style={{ color: '#999999' }}
                            onMouseEnter={e => e.currentTarget.style.color = '#7A6E68'}
                            onMouseLeave={e => e.currentTarget.style.color = '#999999'}>
                            <XCircle size={10}/> Remove
                          </button>
                        )
                      )}
                    </div>
                    {['pending', 'confirmed'].includes(appt.status) && (
                      <button onClick={() => handleCancel(appt._id)}
                        className="text-[10px] font-sans text-rose/60 hover:text-rose transition-colors flex items-center gap-1">
                        <XCircle size={11}/> Cancel
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── ORDERS ────────────────────────────────────────── */}
        {tab === 'orders' && (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="text-center py-16">
                <ShoppingBag size={40} className="text-rose/30 mx-auto mb-3"/>
                <p className="font-display text-lg text-text-soft mb-1">No orders yet</p>
                <Link to="/shop" className="btn-sage mt-4 text-sm inline-flex">Shop Now</Link>
              </div>
            ) : orders.map(order => (
              <div key={order._id} className="glass-panel p-5">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="font-sans text-sm font-semibold text-text-dark">Order #{order._id?.slice(-8).toUpperCase()}</p>
                    <p className="font-sans text-xs text-text-soft">{new Date(order.createdAt).toLocaleDateString()} · {order.items?.length} item(s)</p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className={`text-[10px] font-sans font-medium px-2.5 py-1 rounded-full border capitalize ${STATUS_COLORS[order.status] || ''}`}>
                      {order.status}
                    </span>
                    <p className="font-display text-sm font-bold text-sage">PKR {order.totalAmount?.toLocaleString()}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {order.items?.map((item, i) => (
                    <div key={i} className="flex items-center gap-1.5 bg-cream-dark/50 rounded-xl px-3 py-1.5">
                      <Package size={11} className="text-text-soft"/>
                      <span className="font-sans text-xs text-text-mid">{item.name}</span>
                      <span className="font-sans text-xs text-text-soft">×{item.quantity}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── LOYALTY POINTS ────────────────────────────────── */}
        {tab === 'loyalty' && (
          <div className="space-y-6">
            {loyalty ? (
              <>
                <div className="glass-panel p-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-sans text-xs text-text-soft uppercase tracking-widest mb-2">Your Balance</p>
                      <p className="font-display text-5xl font-bold text-gold mb-1">{loyalty.points?.toLocaleString()}</p>
                      <p className="font-sans text-sm text-text-soft">points</p>
                    </div>
                    <span className={`text-sm font-sans font-bold px-4 py-2 rounded-full border ${tierColor.text} ${tierColor.bg} ${tierColor.border}`}>
                      {loyalty.tier} Tier
                    </span>
                  </div>
                  {loyalty.nextTierPoints > 0 && (
                    <div className="mt-5">
                      <div className="flex justify-between font-sans text-xs text-text-soft mb-1.5">
                        <span>{loyalty.tier}</span>
                        <span>{loyalty.nextTierPoints?.toLocaleString()} pts to {loyalty.nextTierName}</span>
                      </div>
                      <div className="h-2 bg-cream-dark rounded-full overflow-hidden">
                        <div className="h-full bg-gold rounded-full transition-all duration-700"
                          style={{ width: `${Math.min(100, loyalty.progressPct || 0)}%` }}/>
                      </div>
                    </div>
                  )}
                </div>

                <div className="grid lg:grid-cols-2 gap-6">
                  <div className="glass-panel p-6">
                    <h3 className="font-display text-base font-semibold text-text-dark mb-1">Redeem Points</h3>
                    <p className="font-sans text-xs text-text-soft mb-4">100 pts = PKR 50 off. Choose 200–500 at a time.</p>
                    <div className="flex gap-2 mb-4">
                      {[200, 300, 400, 500].map(v => (
                        <button key={v} onClick={() => setRedeemAmt(v)}
                          className={`flex-1 py-2 rounded-xl font-sans text-xs font-medium border transition-all ${
                            redeemAmt === v ? 'bg-gold text-white border-gold' : 'border-rose-blush text-text-soft hover:border-gold'
                          }`}>{v}</button>
                      ))}
                    </div>
                    <div className="p-3 rounded-xl bg-cream-dark/60 mb-4">
                      <p className="font-sans text-xs text-text-soft">You will receive</p>
                      <p className="font-display text-xl font-bold text-sage">PKR {(redeemAmt / 2).toFixed(0)} discount</p>
                    </div>
                    <button onClick={handleRedeem}
                      disabled={redeeming || (loyalty.points || 0) < redeemAmt}
                      className="w-full btn-sage justify-center py-3 text-sm disabled:opacity-50 disabled:cursor-not-allowed">
                      {redeeming ? 'Redeeming…' : `Redeem ${redeemAmt} Points`}
                    </button>
                    {(loyalty.points || 0) < 200 && (
                      <p className="font-sans text-xs text-text-soft text-center mt-2">Earn more by booking services or shopping.</p>
                    )}
                  </div>

                  <div className="glass-panel p-6">
                    <h3 className="font-display text-base font-semibold text-text-dark mb-4">How to Earn</h3>
                    <div className="space-y-2">
                      {[
                        ['Book a service',     '+100 pts per visit'  ],
                        ['Shop products',      '+1 pt per PKR 100'   ],
                        ['Leave a review',     '+50 pts'             ],
                        ['Refer a friend',     '+200 pts'            ],
                        ['Birthday bonus',     '+500 pts'            ],
                      ].map(([action, pts]) => (
                        <div key={action} className="flex items-center justify-between py-2 border-b border-rose-blush/20 last:border-0">
                          <span className="font-sans text-sm text-text-mid">{action}</span>
                          <span className="font-sans text-xs font-bold text-gold">{pts}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {loyalty.history?.length > 0 && (
                  <div className="glass-panel p-6">
                    <h3 className="font-display text-base font-semibold text-text-dark mb-4">Points History</h3>
                    <div className="space-y-1">
                      {loyalty.history.map((h, i) => (
                        <div key={i} className="flex items-center justify-between py-2 border-b border-rose-blush/20 last:border-0">
                          <div>
                            <p className="font-sans text-sm text-text-dark">{h.description}</p>
                            <p className="font-sans text-xs text-text-soft">{new Date(h.date).toLocaleDateString()}</p>
                          </div>
                          <span className={`font-sans text-sm font-bold ${h.points >= 0 ? 'text-sage' : 'text-rose'}`}>
                            {h.points >= 0 ? '+' : ''}{h.points}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-16">
                <Sparkles size={40} className="text-gold/40 mx-auto mb-3"/>
                <p className="font-display text-lg text-text-soft">Loyalty data unavailable</p>
              </div>
            )}
          </div>
        )}

        {/* ── MEMBERSHIP ────────────────────────────────────── */}
        {tab === 'membership' && (
          <div className="space-y-6">
            {membership?.tier !== 'none' && membership && (
              <div className="glass-panel p-6 border-l-4 border-sage">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-sans text-xs text-text-soft uppercase tracking-widest mb-1">Current Plan</p>
                    <p className="font-display text-2xl font-semibold text-text-dark capitalize">{membership.tier} Membership</p>
                    <p className="font-sans text-sm text-text-soft mt-1">
                      Status: <span className="capitalize font-medium text-sage">{membership.status?.replace('_', ' ')}</span>
                      {membership.expiresAt && ` · Valid until ${new Date(membership.expiresAt).toLocaleDateString()}`}
                    </p>
                  </div>
                  <button onClick={handleCancelMembership} className="font-sans text-xs text-rose/60 hover:text-rose transition-colors">
                    Cancel plan
                  </button>
                </div>
                {membership.perks?.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {membership.perks.map((p, i) => (
                      <span key={i} className="flex items-center gap-1 font-sans text-xs bg-sage-mist/40 text-sage px-3 py-1 rounded-full">
                        <Check size={10}/> {p}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {PLANS_LIST.map(plan => {
                const isCurrent = membership?.tier === plan.key && membership?.status === 'active';
                return (
                  <div key={plan.key} className={`relative glass-panel p-6 ${plan.popular ? 'ring-2 ring-rose' : ''}`}>
                    {plan.popular && (
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-rose text-white text-[10px] font-sans font-medium px-4 py-1 rounded-full shadow-sm">
                        MOST LOVED
                      </div>
                    )}
                    <div className="text-2xl mb-2">{plan.icon}</div>
                    <h3 className="font-display text-xl font-semibold text-text-dark">{plan.name}</h3>
                    <p className="font-sans text-xs text-text-soft mb-3">{plan.tagline}</p>
                    <p className="font-display text-2xl font-bold text-sage mb-4">
                      PKR {plan.price.toLocaleString()}
                      <span className="font-sans text-sm font-normal text-text-soft"> /mo</span>
                    </p>
                    <ul className="space-y-2 mb-5">
                      {plan.perks.slice(0, 4).map((p, i) => (
                        <li key={i} className="flex items-start gap-2 font-sans text-xs text-text-mid">
                          <Check size={12} className="text-sage shrink-0 mt-0.5"/> {p}
                        </li>
                      ))}
                    </ul>
                    <button onClick={() => handleSubscribe(plan.key)} disabled={isCurrent}
                      className={`w-full justify-center py-2.5 text-sm ${plan.btnClass} disabled:opacity-50 disabled:cursor-not-allowed`}>
                      {isCurrent ? '✓ Current Plan' : `Join ${plan.name}`}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── PROFILE ───────────────────────────────────────── */}
        {tab === 'profile' && (
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="glass-panel p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-14 h-14 rounded-full bg-sage flex items-center justify-center text-white font-display text-2xl font-semibold shrink-0">
                  {user?.firstName?.charAt(0)}
                </div>
                <div>
                  <p className="font-display text-lg font-semibold text-text-dark">{user?.firstName} {user?.lastName}</p>
                  <p className="font-sans text-xs text-text-soft capitalize">
                    {user?.membershipTier === 'none' ? 'Free Member' : `${user?.membershipTier} Member`}
                  </p>
                </div>
              </div>

              <h3 className="font-display text-sm font-semibold text-text-dark mb-4 flex items-center gap-2">
                <User size={14} className="text-text-soft"/> Personal Information
              </h3>
              <form onSubmit={handleSaveProfile} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-sans text-xs text-text-soft block mb-1">First Name</label>
                    <input value={profileData.firstName} onChange={e => setProfileData(d => ({ ...d, firstName: e.target.value }))}
                      className="input-luxury text-sm" placeholder="First name"/>
                  </div>
                  <div>
                    <label className="font-sans text-xs text-text-soft block mb-1">Last Name</label>
                    <input value={profileData.lastName} onChange={e => setProfileData(d => ({ ...d, lastName: e.target.value }))}
                      className="input-luxury text-sm" placeholder="Last name"/>
                  </div>
                </div>
                <div>
                  <label className="font-sans text-xs text-text-soft block mb-1">Email</label>
                  <input value={profileData.email} onChange={e => setProfileData(d => ({ ...d, email: e.target.value }))}
                    type="email" className="input-luxury text-sm" placeholder="Email address"/>
                </div>
                <div>
                  <label className="font-sans text-xs text-text-soft block mb-1">Phone</label>
                  <input value={profileData.phone} onChange={e => setProfileData(d => ({ ...d, phone: e.target.value }))}
                    className="input-luxury text-sm" placeholder="Phone number"/>
                </div>
                <button type="submit" disabled={saving}
                  className="w-full btn-sage justify-center py-3 text-sm disabled:opacity-60">
                  {saving ? 'Saving…' : 'Save Changes'}
                </button>
              </form>
            </div>

            <div className="space-y-6">
              <div className="glass-panel p-6">
                <h3 className="font-display text-sm font-semibold text-text-dark mb-4 flex items-center gap-2">
                  <Lock size={14} className="text-text-soft"/> Change Password
                </h3>
                <form onSubmit={handleChangePassword} className="space-y-3">
                  <div>
                    <label className="font-sans text-xs text-text-soft block mb-1">Current Password</label>
                    <input type="password" value={pwData.currentPassword}
                      onChange={e => setPwData(d => ({ ...d, currentPassword: e.target.value }))}
                      className="input-luxury text-sm" placeholder="Current password"/>
                  </div>
                  <div>
                    <label className="font-sans text-xs text-text-soft block mb-1">New Password</label>
                    <input type="password" value={pwData.newPassword}
                      onChange={e => setPwData(d => ({ ...d, newPassword: e.target.value }))}
                      className="input-luxury text-sm" placeholder="At least 6 characters"/>
                  </div>
                  <div>
                    <label className="font-sans text-xs text-text-soft block mb-1">Confirm New Password</label>
                    <input type="password" value={pwData.confirmPassword}
                      onChange={e => setPwData(d => ({ ...d, confirmPassword: e.target.value }))}
                      className="input-luxury text-sm" placeholder="Repeat new password"/>
                  </div>
                  <button type="submit" disabled={saving}
                    className="w-full btn-outline justify-center py-3 text-sm disabled:opacity-60">
                    {saving ? 'Updating…' : 'Update Password'}
                  </button>
                </form>
              </div>

              <div className="glass-panel p-5 space-y-3">
                {[
                  { label: 'Member Since',   value: user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—' },
                  { label: 'Loyalty Points', value: `${user?.loyaltyPoints || 0} pts` },
                  { label: 'Total Bookings', value: appointments.length },
                  { label: 'Total Orders',   value: orders.length },
                ].map(({ label, value }) => (
                  <div key={label} className="flex justify-between py-1.5 border-b border-rose-blush/20 last:border-0">
                    <span className="font-sans text-xs text-text-soft">{label}</span>
                    <span className="font-sans text-xs font-medium text-text-dark capitalize">{value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
