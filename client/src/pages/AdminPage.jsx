import { useState, useEffect } from 'react';
import { LayoutDashboard, CalendarCheck, Sparkles, ShoppingBag, Users, Package, TrendingUp,
         Plus, Edit2, Trash2, X, Check, Search, Star, Crown, MessageSquare, Eye, EyeOff,
         Reply, BarChart2, UserCheck } from 'lucide-react';
import { api } from '../context/AuthContext';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';

const STATUS_COLORS = {
  pending:    'bg-amber-50 text-amber-600 border-amber-200',
  confirmed:  'bg-sage-mist text-sage border-sage-mist',
  completed:  'bg-green-50 text-green-600 border-green-200',
  cancelled:  'bg-red-50 text-red-500 border-red-200',
  in_progress:'bg-blue-50 text-blue-600 border-blue-200',
  processing: 'bg-blue-50 text-blue-600 border-blue-200',
  shipped:    'bg-violet-50 text-violet-600 border-violet-200',
  delivered:  'bg-green-50 text-green-600 border-green-200',
};

const APPT_STATUSES = ['pending','confirmed','in_progress','completed','cancelled'];
const ORDER_STATUSES = ['pending','processing','shipped','delivered','cancelled'];

export default function AdminPage() {
  const [tab, setTab] = useState('overview');
  const [stats, setStats]           = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [services,   setServices]   = useState([]);
  const [products,   setProducts]   = useState([]);
  const [staff,      setStaff]      = useState([]);
  const [orders,     setOrders]     = useState([]);
  const [customers,  setCustomers]  = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [search,     setSearch]     = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  // Modals
  const [serviceModal, setServiceModal] = useState(null); // null | 'create' | service obj
  const [productModal, setProductModal] = useState(null);
  const [staffModal,   setStaffModal]   = useState(null);

  useEffect(() => { loadAll(); }, []);

  const loadAll = async () => {
    try {
      const [sRes, aRes, svRes, prRes, stRes, oRes, cRes, rRes, mRes, anRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/appointments/all'),
        api.get('/services'),
        api.get('/products'),
        api.get('/staff'),
        api.get('/orders/all'),
        api.get('/admin/customers'),
        api.get('/admin/reviews').catch(() => ({ data: { reviews: [] } })),
        api.get('/admin/memberships').catch(() => ({ data: { memberships: [] } })),
        api.get('/admin/analytics').catch(() => ({ data: null })),
      ]);
      setStats(sRes.data.stats);
      setAppointments(aRes.data.appointments || []);
      setServices(svRes.data.services || []);
      setProducts(prRes.data.products || []);
      setStaff(stRes.data.staff || []);
      setOrders(oRes.data.orders || []);
      setCustomers(cRes.data.customers || []);
      setReviews(rRes.data.reviews || []);
      setMemberships(mRes.data.memberships || []);
      setAnalytics(anRes.data);
    } catch (err) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const approveReview = async (id) => {
    try {
      await api.patch(`/admin/reviews/${id}/approve`);
      setReviews(prev => prev.map(r => r._id === id ? { ...r, isApproved: true } : r));
      toast.success('Review approved ✓');
    } catch { toast.error('Failed.'); }
  };

  const hideReview = async (id, current) => {
    try {
      await api.patch(`/admin/reviews/${id}/hide`);
      setReviews(prev => prev.map(r => r._id === id ? { ...r, isHidden: !current } : r));
      toast.success(current ? 'Review unhidden' : 'Review hidden');
    } catch { toast.error('Failed.'); }
  };

  const deleteReview = async (id) => {
    if (!confirm('Delete this review permanently?')) return;
    try {
      await api.delete(`/admin/reviews/${id}`);
      setReviews(prev => prev.filter(r => r._id !== id));
      toast.success('Review deleted.');
    } catch { toast.error('Failed.'); }
  };

  const submitReply = async () => {
    if (!replyText.trim()) return;
    try {
      await api.post(`/admin/reviews/${replyModal._id}/reply`, { reply: replyText });
      setReviews(prev => prev.map(r => r._id === replyModal._id ? { ...r, adminReply: replyText } : r));
      setReplyModal(null);
      setReplyText('');
      toast.success('Reply posted ✓');
    } catch { toast.error('Failed.'); }
  };

  const manageMembership = async (userId, action) => {
    try {
      await api.post(`/admin/memberships/${userId}`, { action });
      const mRes = await api.get('/admin/memberships');
      setMemberships(mRes.data.memberships || []);
      toast.success('Membership updated ✓');
    } catch { toast.error('Failed.'); }
  };

  const updateApptStatus = async (id, status) => {
    try {
      await api.patch(`/appointments/${id}/status`, { status });
      setAppointments(prev => prev.map(a => a._id === id ? { ...a, status } : a));
      toast.success('Status updated ✓');
      loadAll(); // refresh stats
    } catch { toast.error('Update failed'); }
  };

  const updateOrderStatus = async (id, status) => {
    try {
      await api.patch(`/orders/${id}/status`, { status });
      setOrders(prev => prev.map(o => o._id === id ? { ...o, status } : o));
      toast.success('Order status updated ✓');
    } catch { toast.error('Update failed'); }
  };

  const deleteService = async (id) => {
    if (!confirm('Deactivate this service?')) return;
    await api.delete(`/services/${id}`);
    setServices(prev => prev.filter(s => s._id !== id));
    toast.success('Service deactivated');
  };

  const deleteProduct = async (id) => {
    if (!confirm('Deactivate this product?')) return;
    await api.delete(`/products/${id}`);
    setProducts(prev => prev.filter(p => p._id !== id));
    toast.success('Product deactivated');
  };

  const [reviews,     setReviews]     = useState([]);
  const [memberships, setMemberships] = useState([]);
  const [analytics,   setAnalytics]   = useState(null);
  const [replyModal,  setReplyModal]  = useState(null);
  const [replyText,   setReplyText]   = useState('');

  const TABS = [
    { key:'overview',     label:'Overview',     Icon: LayoutDashboard },
    { key:'analytics',    label:'Analytics',    Icon: BarChart2       },
    { key:'appointments', label:'Appointments', Icon: CalendarCheck   },
    { key:'orders',       label:'Orders',       Icon: ShoppingBag     },
    { key:'services',     label:'Services',     Icon: Sparkles        },
    { key:'products',     label:'Products',     Icon: Package         },
    { key:'staff',        label:'Staff',        Icon: Users           },
    { key:'customers',    label:'Customers',    Icon: UserCheck       },
    { key:'reviews',      label:'Reviews',      Icon: Star            },
    { key:'memberships',  label:'Memberships',  Icon: Crown           },
  ];

  const filteredAppts = appointments.filter(a => {
    const matchSearch = !search || a.customer?.firstName?.toLowerCase().includes(search.toLowerCase()) || a.service?.name?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = !filterStatus || a.status === filterStatus;
    return matchSearch && matchStatus;
  });

  if (loading) return (
    <div className="min-h-screen bg-cream flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-rose/30 border-t-rose rounded-full animate-spin"/>
    </div>
  );

  return (
    <div className="min-h-screen bg-cream">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Header */}
        <div className="mb-8">
          <p className="section-label mb-1">Admin Panel</p>
          <h1 className="font-display text-3xl font-semibold text-text-dark">GlowHaven Dashboard</h1>
        </div>

        {/* Tab bar */}
        <div className="flex gap-2 overflow-x-auto pb-0 mb-8 border-b border-rose-blush/30">
          {TABS.map(({ key, label, Icon }) => (
            <button key={key} onClick={() => setTab(key)}
              className={`flex items-center gap-2 px-4 py-2.5 font-sans text-sm font-medium border-b-2 -mb-px whitespace-nowrap transition-all duration-200 ${
                tab === key ? 'border-rose text-rose' : 'border-transparent text-text-soft hover:text-sage'
              }`}>
              <Icon size={14}/> {label}
            </button>
          ))}
        </div>

        {/* ── OVERVIEW ──────────────────────────────────────────── */}
        {tab === 'overview' && stats && (
          <div>
            {/* Stat cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {[
                { label:'Total Customers',    value: stats.totalCustomers,    color:'text-sage',   bg:'bg-sage-mist' },
                { label:'Total Appointments', value: stats.totalAppointments, color:'text-rose',   bg:'bg-rose-petal' },
                { label:'Total Orders',       value: stats.totalOrders,       color:'text-violet-500', bg:'bg-violet-50' },
                { label:'Total Revenue',      value: `PKR ${stats.totalRevenue?.toLocaleString()}`, color:'text-gold', bg:'bg-gold-pale' },
              ].map(({ label, value, color, bg }) => (
                <div key={label} className="glass-panel p-5">
                  <p className="font-sans text-xs text-text-soft mb-1">{label}</p>
                  <p className={`font-display text-2xl font-bold ${color}`}>{value}</p>
                </div>
              ))}
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
              {/* Recent appointments */}
              <div className="glass-panel p-5">
                <h3 className="font-display text-base font-semibold text-text-dark mb-4">Recent Appointments</h3>
                <div className="space-y-3">
                  {appointments.slice(0,6).map(a => (
                    <div key={a._id} className="flex items-center justify-between py-2 border-b border-rose-blush/20 last:border-0">
                      <div>
                        <p className="font-sans text-xs font-medium text-text-dark">{a.customer?.firstName} {a.customer?.lastName}</p>
                        <p className="font-sans text-[10px] text-text-soft">{a.service?.name}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-sans text-xs text-text-soft">PKR {a.totalPrice?.toLocaleString()}</span>
                        <span className={`text-[10px] font-sans font-medium px-2 py-0.5 rounded-full border capitalize ${STATUS_COLORS[a.status] || ''}`}>
                          {a.status?.replace('_',' ')}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Revenue breakdown */}
              <div className="glass-panel p-5">
                <h3 className="font-display text-base font-semibold text-text-dark mb-4">Revenue Breakdown</h3>
                <div className="space-y-4">
                  {[
                    { label:'Service Revenue', value: stats.serviceRevenue || 0, total: stats.totalRevenue || 1, color:'bg-rose' },
                    { label:'Product Revenue', value: stats.productRevenue || 0, total: stats.totalRevenue || 1, color:'bg-sage' },
                  ].map(({ label, value, total, color }) => (
                    <div key={label}>
                      <div className="flex justify-between mb-1.5">
                        <span className="font-sans text-sm text-text-mid">{label}</span>
                        <span className="font-sans text-sm font-medium text-text-dark">PKR {value.toLocaleString()}</span>
                      </div>
                      <div className="h-2 bg-cream-dark rounded-full overflow-hidden">
                        <div className={`h-full ${color} rounded-full transition-all duration-700`}
                          style={{ width: `${Math.round((value/total)*100)}%` }}/>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-5 grid grid-cols-3 gap-3">
                  {[
                    { label:'Services', value: stats.totalServices },
                    { label:'Products', value: stats.totalProducts },
                    { label:'Staff',    value: staff.length },
                  ].map(({ label, value }) => (
                    <div key={label} className="bg-cream-dark/50 rounded-xl p-3 text-center">
                      <p className="font-display text-xl font-bold text-text-dark">{value}</p>
                      <p className="font-sans text-[10px] text-text-soft">{label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── APPOINTMENTS ──────────────────────────────────────── */}
        {tab === 'appointments' && (
          <div>
            {/* Filters */}
            <div className="flex flex-wrap gap-3 mb-5">
              <div className="relative flex-1 max-w-xs">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-soft"/>
                <input value={search} onChange={e => setSearch(e.target.value)}
                  placeholder="Search customer, service…"
                  className="input-luxury pl-9 text-sm"/>
              </div>
              <div className="flex gap-2 flex-wrap">
                {['', ...APPT_STATUSES].map(s => (
                  <button key={s} onClick={() => setFilterStatus(s)}
                    className={`px-3 py-1.5 rounded-full font-sans text-xs border transition-all duration-200 ${
                      filterStatus === s ? 'bg-sage text-white border-sage' : 'bg-white border-rose-blush text-text-soft hover:border-rose'
                    }`}>
                    {s || 'All'}
                    {s && <span className="ml-1">({appointments.filter(a => a.status === s).length})</span>}
                  </button>
                ))}
              </div>
            </div>

            <div className="glass-panel overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-cream-dark/50 border-b border-rose-blush/30">
                      {['Customer','Service','Date & Time','Location','Amount','Status','Action'].map(h => (
                        <th key={h} className="px-4 py-3 text-left font-sans text-xs font-medium text-text-soft uppercase tracking-wider">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-rose-blush/20">
                    {filteredAppts.map(a => (
                      <tr key={a._id} className="hover:bg-cream-dark/30 transition-colors">
                        <td className="px-4 py-3">
                          <p className="font-sans text-sm text-text-dark">{a.customer?.firstName} {a.customer?.lastName}</p>
                          <p className="font-sans text-xs text-text-soft">{a.customer?.email}</p>
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-sans text-sm text-text-dark">{a.service?.name}</p>
                          <p className="font-sans text-xs text-text-soft capitalize">{a.service?.category}</p>
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-sans text-xs text-text-dark">{a.appointmentDate ? new Date(a.appointmentDate).toLocaleDateString() : '—'}</p>
                          <p className="font-sans text-xs text-text-soft">{a.timeSlot}</p>
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-sans text-xs text-text-mid capitalize">{a.locationType?.replace('_',' ')}</p>
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-sans text-sm font-medium text-sage">PKR {a.totalPrice?.toLocaleString()}</p>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`text-[10px] font-sans font-medium px-2 py-1 rounded-full border capitalize ${STATUS_COLORS[a.status] || ''}`}>
                            {a.status?.replace('_',' ')}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <select value={a.status} onChange={e => updateApptStatus(a._id, e.target.value)}
                            className="font-sans text-xs border border-rose-blush rounded-lg px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-rose/20 bg-white text-text-dark">
                            {APPT_STATUSES.map(s => <option key={s} value={s}>{s.replace('_',' ')}</option>)}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {filteredAppts.length === 0 && (
                  <div className="py-16 text-center">
                    <p className="font-sans text-sm text-text-soft">No appointments found</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ── ORDERS ────────────────────────────────────────────── */}
        {tab === 'orders' && (
          <div className="glass-panel overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-cream-dark/50 border-b border-rose-blush/30">
                    {['Order ID','Customer','Items','Total','Status','Action'].map(h => (
                      <th key={h} className="px-4 py-3 text-left font-sans text-xs font-medium text-text-soft uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-rose-blush/20">
                  {orders.map(o => (
                    <tr key={o._id} className="hover:bg-cream-dark/30 transition-colors">
                      <td className="px-4 py-3 font-sans text-xs text-text-soft">#{o._id?.slice(-8).toUpperCase()}</td>
                      <td className="px-4 py-3">
                        <p className="font-sans text-sm text-text-dark">{o.customer?.firstName} {o.customer?.lastName}</p>
                        <p className="font-sans text-xs text-text-soft">{o.customer?.email}</p>
                      </td>
                      <td className="px-4 py-3 font-sans text-xs text-text-mid">{o.items?.length} item(s)</td>
                      <td className="px-4 py-3 font-sans text-sm font-medium text-sage">PKR {o.totalAmount?.toLocaleString()}</td>
                      <td className="px-4 py-3">
                        <span className={`text-[10px] font-sans font-medium px-2 py-1 rounded-full border capitalize ${STATUS_COLORS[o.status] || ''}`}>
                          {o.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <select value={o.status} onChange={e => updateOrderStatus(o._id, e.target.value)}
                          className="font-sans text-xs border border-rose-blush rounded-lg px-2 py-1.5 focus:outline-none bg-white text-text-dark">
                          {ORDER_STATUSES.map(s => <option key={s}>{s}</option>)}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {orders.length === 0 && <div className="py-16 text-center"><p className="font-sans text-sm text-text-soft">No orders yet</p></div>}
            </div>
          </div>
        )}

        {/* ── SERVICES ──────────────────────────────────────────── */}
        {tab === 'services' && (
          <div>
            <div className="flex justify-between items-center mb-5">
              <p className="font-sans text-sm text-text-soft">{services.length} services</p>
              <button onClick={() => setServiceModal('create')} className="btn-sage text-sm">
                <Plus size={14}/> Add Service
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {services.map(svc => (
                <div key={svc._id} className="glass-panel p-5 group">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <p className="font-sans text-sm font-semibold text-text-dark">{svc.name}</p>
                      <p className="font-sans text-xs text-text-soft capitalize">{svc.category} · {svc.duration} min</p>
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => setServiceModal(svc)}
                        className="w-7 h-7 rounded-full bg-sage-mist flex items-center justify-center text-sage hover:bg-sage hover:text-white transition-all">
                        <Edit2 size={11}/>
                      </button>
                      <button onClick={() => deleteService(svc._id)}
                        className="w-7 h-7 rounded-full bg-rose-petal flex items-center justify-center text-rose hover:bg-rose hover:text-white transition-all">
                        <Trash2 size={11}/>
                      </button>
                    </div>
                  </div>
                  <p className="font-sans text-xs text-text-soft mb-2">{svc.shortDescription}</p>
                  <div className="flex items-center justify-between">
                    <p className="font-display text-base font-semibold text-sage">PKR {svc.price?.toLocaleString()}</p>
                    {svc.badge && <span className="badge-rose">{svc.badge}</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── PRODUCTS ──────────────────────────────────────────── */}
        {tab === 'products' && (
          <div>
            <div className="flex justify-between items-center mb-5">
              <p className="font-sans text-sm text-text-soft">{products.length} products</p>
              <button onClick={() => setProductModal('create')} className="btn-sage text-sm">
                <Plus size={14}/> Add Product
              </button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {products.map(prod => (
                <div key={prod._id} className="glass-panel p-4 group">
                  <div className="flex items-start justify-between gap-1 mb-2">
                    <p className="font-sans text-xs font-semibold text-text-dark line-clamp-2">{prod.name}</p>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                      <button onClick={() => setProductModal(prod)}
                        className="w-6 h-6 rounded-full bg-sage-mist flex items-center justify-center text-sage hover:bg-sage hover:text-white transition-all">
                        <Edit2 size={10}/>
                      </button>
                      <button onClick={() => deleteProduct(prod._id)}
                        className="w-6 h-6 rounded-full bg-rose-petal flex items-center justify-center text-rose hover:bg-rose hover:text-white transition-all">
                        <Trash2 size={10}/>
                      </button>
                    </div>
                  </div>
                  <p className="font-sans text-[10px] text-text-soft capitalize mb-2">{prod.category?.replace('_',' ')}</p>
                  <p className="font-display text-sm font-bold text-sage">PKR {prod.price?.toLocaleString()}</p>
                  {prod.badge && <span className="badge-rose mt-1 inline-block">{prod.badge}</span>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── STAFF ─────────────────────────────────────────────── */}
        {tab === 'staff' && (
          <div>
            <div className="flex justify-between items-center mb-5">
              <p className="font-sans text-sm text-text-soft">{staff.length} staff members</p>
              <button onClick={() => setStaffModal('create')} className="btn-sage text-sm">
                <Plus size={14}/> Add Staff
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {staff.map(s => (
                <div key={s._id} className="glass-panel p-5 flex items-center gap-4 group">
                  <div className="w-14 h-14 rounded-full bg-rose-blush flex items-center justify-center font-display text-rose text-xl font-semibold shrink-0">
                    {s.firstName.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-sans text-sm font-semibold text-text-dark">{s.firstName} {s.lastName}</p>
                    <p className="font-sans text-xs text-text-soft capitalize">{s.role?.replace('_',' ')}</p>
                    <p className="font-sans text-xs text-text-soft">{s.experienceYears} yrs exp · ⭐ {s.rating}</p>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => setStaffModal(s)}
                      className="w-7 h-7 rounded-full bg-sage-mist flex items-center justify-center text-sage hover:bg-sage hover:text-white transition-all">
                      <Edit2 size={11}/>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── ANALYTICS ─────────────────────────────────────────── */}
        {tab === 'analytics' && (
          <div className="space-y-6">
            {analytics ? (
              <>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { label:'Total Revenue',      value:`PKR ${analytics.totalRevenue?.toLocaleString() || 0}`, color:'text-gold' },
                    { label:'Service Revenue',     value:`PKR ${analytics.serviceRevenue?.toLocaleString() || 0}`, color:'text-rose' },
                    { label:'Product Revenue',     value:`PKR ${analytics.productRevenue?.toLocaleString() || 0}`, color:'text-sage' },
                    { label:'Avg Order Value',     value:`PKR ${analytics.avgOrderValue?.toLocaleString() || 0}`, color:'text-violet-500' },
                  ].map(({ label, value, color }) => (
                    <div key={label} className="glass-panel p-5">
                      <p className="font-sans text-xs text-text-soft mb-1">{label}</p>
                      <p className={`font-display text-xl font-bold ${color}`}>{value}</p>
                    </div>
                  ))}
                </div>

                {/* Top products */}
                {analytics.topProducts?.length > 0 && (
                  <div className="glass-panel p-5">
                    <h3 className="font-display text-base font-semibold text-text-dark mb-4">Top Products by Revenue</h3>
                    <div className="space-y-3">
                      {analytics.topProducts.map((p, i) => (
                        <div key={i}>
                          <div className="flex justify-between mb-1">
                            <span className="font-sans text-sm text-text-mid">{p.name}</span>
                            <span className="font-sans text-sm font-medium text-text-dark">PKR {p.revenue?.toLocaleString()}</span>
                          </div>
                          <div className="h-1.5 bg-cream-dark rounded-full overflow-hidden">
                            <div className="h-full bg-sage rounded-full transition-all duration-700"
                              style={{ width:`${analytics.topProducts[0]?.revenue ? (p.revenue/analytics.topProducts[0].revenue)*100 : 0}%` }}/>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Appointments by category */}
                {analytics.byCategory?.length > 0 && (
                  <div className="glass-panel p-5">
                    <h3 className="font-display text-base font-semibold text-text-dark mb-4">Appointments by Category</h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {analytics.byCategory.map((c, i) => (
                        <div key={i} className="bg-cream-dark/40 rounded-xl p-4 text-center">
                          <p className="font-display text-2xl font-bold text-rose mb-1">{c.count}</p>
                          <p className="font-sans text-xs text-text-soft capitalize">{c._id || 'Other'}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-16">
                <BarChart2 size={40} className="text-rose/30 mx-auto mb-3"/>
                <p className="font-display text-lg text-text-soft">Analytics data unavailable</p>
                <p className="font-sans text-sm text-text-soft mt-1">Create appointments and orders to see analytics.</p>
              </div>
            )}
          </div>
        )}

        {/* ── CUSTOMERS ─────────────────────────────────────────── */}
        {tab === 'customers' && (
          <div>
            <div className="flex items-center justify-between mb-5">
              <p className="font-sans text-sm text-text-soft">{customers.length} customers</p>
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-soft"/>
                <input value={search} onChange={e => setSearch(e.target.value)}
                  placeholder="Search customers…" className="input-luxury pl-9 text-sm max-w-xs"/>
              </div>
            </div>
            <div className="glass-panel overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-cream-dark/50 border-b border-rose-blush/30">
                      {['Name','Email','Phone','Appointments','Orders','Membership','Joined'].map(h => (
                        <th key={h} className="px-4 py-3 text-left font-sans text-xs font-medium text-text-soft uppercase tracking-wider">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-rose-blush/20">
                    {customers.filter(c =>
                      !search ||
                      `${c.firstName} ${c.lastName}`.toLowerCase().includes(search.toLowerCase()) ||
                      c.email?.toLowerCase().includes(search.toLowerCase())
                    ).map(c => (
                      <tr key={c._id} className="hover:bg-cream-dark/30 transition-colors">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-rose-blush flex items-center justify-center font-display text-rose text-sm font-semibold shrink-0">
                              {c.firstName?.charAt(0)}
                            </div>
                            <span className="font-sans text-sm text-text-dark">{c.firstName} {c.lastName}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 font-sans text-xs text-text-soft">{c.email}</td>
                        <td className="px-4 py-3 font-sans text-xs text-text-soft">{c.phone || '—'}</td>
                        <td className="px-4 py-3 font-sans text-sm font-medium text-text-dark text-center">{c.appointmentCount || 0}</td>
                        <td className="px-4 py-3 font-sans text-sm font-medium text-text-dark text-center">{c.orderCount || 0}</td>
                        <td className="px-4 py-3">
                          <span className={`text-[10px] font-sans font-medium px-2 py-1 rounded-full border capitalize ${
                            c.membershipTier === 'none' ? 'bg-cream-dark text-text-soft border-rose-blush/30' :
                            c.membershipTier === 'haven' ? 'bg-sage-mist text-sage border-sage-mist' : 'badge-rose'
                          }`}>
                            {c.membershipTier === 'none' ? 'Free' : c.membershipTier}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-sans text-xs text-text-soft">
                          {c.createdAt ? new Date(c.createdAt).toLocaleDateString() : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {customers.length === 0 && (
                  <div className="py-12 text-center"><p className="font-sans text-sm text-text-soft">No customers yet</p></div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ── REVIEWS ───────────────────────────────────────────── */}
        {tab === 'reviews' && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-4 mb-6">
              {[
                { label:'Total Reviews',    value: reviews.length,                             color:'text-text-dark' },
                { label:'Pending Approval', value: reviews.filter(r=>!r.isApproved).length,   color:'text-amber-600' },
                { label:'Published',        value: reviews.filter(r=>r.isApproved && !r.isHidden).length, color:'text-sage' },
              ].map(({ label, value, color }) => (
                <div key={label} className="glass-panel p-4 text-center">
                  <p className={`font-display text-2xl font-bold ${color}`}>{value}</p>
                  <p className="font-sans text-xs text-text-soft mt-1">{label}</p>
                </div>
              ))}
            </div>

            {reviews.length === 0 ? (
              <div className="text-center py-16">
                <Star size={40} className="text-gold/30 mx-auto mb-3"/>
                <p className="font-display text-lg text-text-soft">No reviews yet</p>
              </div>
            ) : reviews.map(r => (
              <div key={r._id} className={`glass-panel p-5 ${r.isHidden ? 'opacity-60' : ''}`}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="font-sans text-sm font-medium text-text-dark">
                        {r.customer?.firstName} {r.customer?.lastName}
                      </span>
                      <div className="flex gap-0.5">
                        {Array.from({length:5}).map((_,i) => (
                          <Star key={i} size={10} className={i < r.rating ? 'text-gold fill-gold' : 'text-gold/20'}/>
                        ))}
                      </div>
                      {!r.isApproved && <span className="text-[10px] font-sans font-medium px-2 py-0.5 rounded-full bg-amber-50 text-amber-600 border border-amber-200">Pending</span>}
                      {r.isHidden   && <span className="text-[10px] font-sans font-medium px-2 py-0.5 rounded-full bg-cream-dark text-text-soft border border-rose-blush/30">Hidden</span>}
                    </div>
                    {r.service && <p className="font-sans text-xs text-text-soft mb-1">Service: {r.service?.name}</p>}
                    <p className="font-sans text-sm text-text-mid italic">"{r.comment}"</p>
                    {r.adminReply && (
                      <div className="mt-2 p-2 rounded-lg bg-sage-mist/30 border border-sage-mist">
                        <p className="font-sans text-xs font-medium text-sage mb-0.5">Admin Reply</p>
                        <p className="font-sans text-xs text-text-mid">{r.adminReply}</p>
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col gap-1.5 shrink-0">
                    {!r.isApproved && (
                      <button onClick={() => approveReview(r._id)}
                        className="text-[10px] font-sans font-medium px-2.5 py-1.5 rounded-lg bg-green-50 text-green-700 border border-green-200 hover:bg-green-100 flex items-center gap-1">
                        <Check size={10}/> Approve
                      </button>
                    )}
                    <button onClick={() => hideReview(r._id, r.isHidden)}
                      className="text-[10px] font-sans font-medium px-2.5 py-1.5 rounded-lg bg-cream-dark text-text-soft border border-rose-blush/30 hover:border-rose flex items-center gap-1">
                      {r.isHidden ? <Eye size={10}/> : <EyeOff size={10}/>} {r.isHidden ? 'Unhide' : 'Hide'}
                    </button>
                    <button onClick={() => { setReplyModal(r); setReplyText(r.adminReply || ''); }}
                      className="text-[10px] font-sans font-medium px-2.5 py-1.5 rounded-lg bg-sage-mist text-sage border border-sage-mist hover:bg-sage hover:text-white flex items-center gap-1">
                      <Reply size={10}/> Reply
                    </button>
                    <button onClick={() => deleteReview(r._id)}
                      className="text-[10px] font-sans font-medium px-2.5 py-1.5 rounded-lg bg-rose-petal text-rose border border-rose/20 hover:bg-rose hover:text-white flex items-center gap-1">
                      <Trash2 size={10}/> Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── MEMBERSHIPS ───────────────────────────────────────── */}
        {tab === 'memberships' && (
          <div>
            <div className="grid grid-cols-3 gap-4 mb-6">
              {[
                { label:'Active Members',    value: memberships.filter(m=>m.membershipStatus==='active').length,        color:'text-sage'     },
                { label:'Expiring Soon',     value: memberships.filter(m=>m.membershipStatus==='expiring_soon').length, color:'text-amber-600' },
                { label:'Cancelled/Expired', value: memberships.filter(m=>['cancelled','expired'].includes(m.membershipStatus)).length, color:'text-rose' },
              ].map(({ label, value, color }) => (
                <div key={label} className="glass-panel p-4 text-center">
                  <p className={`font-display text-2xl font-bold ${color}`}>{value}</p>
                  <p className="font-sans text-xs text-text-soft mt-1">{label}</p>
                </div>
              ))}
            </div>

            <div className="glass-panel overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-cream-dark/50 border-b border-rose-blush/30">
                      {['Member','Tier','Status','Expires','Actions'].map(h => (
                        <th key={h} className="px-4 py-3 text-left font-sans text-xs font-medium text-text-soft uppercase tracking-wider">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-rose-blush/20">
                    {memberships.map(m => (
                      <tr key={m._id} className="hover:bg-cream-dark/30 transition-colors">
                        <td className="px-4 py-3">
                          <p className="font-sans text-sm text-text-dark">{m.firstName} {m.lastName}</p>
                          <p className="font-sans text-xs text-text-soft">{m.email}</p>
                        </td>
                        <td className="px-4 py-3">
                          <span className="badge-rose capitalize">{m.membershipTier}</span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`text-[10px] font-sans font-medium px-2 py-1 rounded-full border capitalize ${
                            m.membershipStatus === 'active'        ? 'bg-green-50 text-green-600 border-green-200'  :
                            m.membershipStatus === 'expiring_soon' ? 'bg-amber-50 text-amber-600 border-amber-200' :
                            'bg-red-50 text-red-500 border-red-200'
                          }`}>{m.membershipStatus?.replace('_',' ')}</span>
                        </td>
                        <td className="px-4 py-3 font-sans text-xs text-text-soft">
                          {m.membershipExpiry ? new Date(m.membershipExpiry).toLocaleDateString() : '—'}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex gap-1">
                            <button onClick={() => manageMembership(m._id, 'extend')}
                              className="font-sans text-xs px-2.5 py-1 rounded-lg bg-sage-mist text-sage hover:bg-sage hover:text-white transition-colors">
                              Extend
                            </button>
                            <button onClick={() => manageMembership(m._id, 'cancel')}
                              className="font-sans text-xs px-2.5 py-1 rounded-lg bg-rose-petal text-rose hover:bg-rose hover:text-white transition-colors">
                              Cancel
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {memberships.length === 0 && (
                  <div className="py-12 text-center"><p className="font-sans text-sm text-text-soft">No active memberships</p></div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ── SERVICE MODAL ─────────────────────────────────────── */}
      {serviceModal && (
        <ServiceFormModal
          service={serviceModal === 'create' ? null : serviceModal}
          onClose={() => setServiceModal(null)}
          onSave={async (data) => {
            try {
              if (serviceModal === 'create') {
                const res = await api.post('/services', data);
                setServices(prev => [...prev, res.data.service]);
                toast.success('Service created ✨');
              } else {
                const res = await api.put(`/services/${serviceModal._id}`, data);
                setServices(prev => prev.map(s => s._id === serviceModal._id ? res.data.service : s));
                toast.success('Service updated ✓');
              }
              setServiceModal(null);
            } catch { toast.error('Failed to save'); }
          }}
        />
      )}

      {/* ── PRODUCT MODAL ─────────────────────────────────────── */}
      {productModal && (
        <ProductFormModal
          product={productModal === 'create' ? null : productModal}
          onClose={() => setProductModal(null)}
          onSave={async (data) => {
            try {
              if (productModal === 'create') {
                const res = await api.post('/products', data);
                setProducts(prev => [...prev, res.data.product]);
                toast.success('Product created ✨');
              } else {
                const res = await api.put(`/products/${productModal._id}`, data);
                setProducts(prev => prev.map(p => p._id === productModal._id ? res.data.product : p));
                toast.success('Product updated ✓');
              }
              setProductModal(null);
            } catch { toast.error('Failed to save'); }
          }}
        />
      )}

      {/* ── REPLY MODAL ───────────────────────────────────────── */}
      {replyModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          onClick={e => e.target === e.currentTarget && setReplyModal(null)}>
          <div className="absolute inset-0 bg-text-dark/40 backdrop-blur-sm"/>
          <div className="relative w-full max-w-md glass-panel p-7 animate-scale-in z-10">
            <button onClick={() => setReplyModal(null)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-cream-dark flex items-center justify-center text-text-soft hover:text-sage">
              <X size={16}/>
            </button>
            <h2 className="font-display text-xl font-semibold text-text-dark mb-1">Reply to Review</h2>
            <p className="font-sans text-sm text-text-soft mb-5">
              {replyModal.customer?.firstName} {replyModal.customer?.lastName} · {replyModal.rating}★
            </p>
            <p className="font-sans text-sm text-text-mid italic mb-4">"{replyModal.comment}"</p>
            <textarea
              value={replyText}
              onChange={e => setReplyText(e.target.value)}
              rows={4}
              placeholder="Write your response…"
              className="input-luxury resize-none mb-4"
            />
            <div className="flex gap-3">
              <button onClick={submitReply}
                className="flex-1 btn-sage justify-center py-3 text-sm">
                <Reply size={14}/> Post Reply
              </button>
              <button onClick={() => setReplyModal(null)}
                className="flex-1 btn-outline justify-center py-3 text-sm">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── SERVICE FORM MODAL ─────────────────────────────────────────────────────
function ServiceFormModal({ service, onClose, onSave }) {
  const { register, handleSubmit } = useForm({ defaultValues: service || {} });
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="absolute inset-0 bg-text-dark/40 backdrop-blur-sm"/>
      <div className="relative w-full max-w-lg glass-panel p-7 animate-scale-in z-10 max-h-[90vh] overflow-y-auto">
        <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 rounded-full bg-cream-dark flex items-center justify-center text-text-soft hover:text-sage">
          <X size={16}/>
        </button>
        <h2 className="font-display text-xl font-semibold text-text-dark mb-6">
          {service ? 'Edit Service' : 'Add New Service'}
        </h2>
        <form onSubmit={handleSubmit(onSave)} className="space-y-4">
          <input {...register('name', { required: true })} placeholder="Service name" className="input-luxury"/>
          <select {...register('category', { required: true })} className="input-luxury">
            {['face','skin','hair','nails','bridal','body'].map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <input {...register('shortDescription', { required: true })} placeholder="Short description" className="input-luxury"/>
          <div className="grid grid-cols-2 gap-3">
            <input {...register('price', { required: true })} type="number" placeholder="Price (PKR)" className="input-luxury"/>
            <input {...register('duration', { required: true })} type="number" placeholder="Duration (mins)" className="input-luxury"/>
          </div>
          <input {...register('badge')} placeholder="Badge (optional: Most Popular, New…)" className="input-luxury"/>
          <div className="flex gap-3 pt-2">
            <button type="submit" className="flex-1 btn-sage justify-center py-3 text-sm">
              <Check size={14}/> {service ? 'Update' : 'Create'} Service
            </button>
            <button type="button" onClick={onClose} className="flex-1 btn-outline justify-center py-3 text-sm">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── PRODUCT FORM MODAL ─────────────────────────────────────────────────────
function ProductFormModal({ product, onClose, onSave }) {
  const { register, handleSubmit } = useForm({ defaultValues: product || {} });
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="absolute inset-0 bg-text-dark/40 backdrop-blur-sm"/>
      <div className="relative w-full max-w-lg glass-panel p-7 animate-scale-in z-10 max-h-[90vh] overflow-y-auto">
        <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 rounded-full bg-cream-dark flex items-center justify-center text-text-soft hover:text-sage">
          <X size={16}/>
        </button>
        <h2 className="font-display text-xl font-semibold text-text-dark mb-6">
          {product ? 'Edit Product' : 'Add New Product'}
        </h2>
        <form onSubmit={handleSubmit(onSave)} className="space-y-4">
          <input {...register('name', { required: true })} placeholder="Product name" className="input-luxury"/>
          <select {...register('category', { required: true })} className="input-luxury">
            {['shampoo','conditioner','serum','cream','body','hair_care','tools'].map(c => (
              <option key={c} value={c}>{c.replace('_',' ')}</option>
            ))}
          </select>
          <input {...register('shortDescription')} placeholder="Short description" className="input-luxury"/>
          <div className="grid grid-cols-2 gap-3">
            <input {...register('price', { required: true })} type="number" placeholder="Price (PKR)" className="input-luxury"/>
            <input {...register('stock')} type="number" placeholder="Stock" className="input-luxury"/>
          </div>
          <input {...register('badge')} placeholder="Badge (optional)" className="input-luxury"/>
          <div className="flex gap-3 pt-2">
            <button type="submit" className="flex-1 btn-sage justify-center py-3 text-sm">
              <Check size={14}/> {product ? 'Update' : 'Create'} Product
            </button>
            <button type="button" onClick={onClose} className="flex-1 btn-outline justify-center py-3 text-sm">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}
