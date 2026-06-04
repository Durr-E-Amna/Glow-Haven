import { useState, useEffect } from 'react';
import {
  CalendarCheck, Clock, Star, User, CheckCircle2, XCircle,
  ChevronDown, ChevronUp, MessageSquare, Calendar, AlertCircle,
} from 'lucide-react';
import { api } from '../context/AuthContext';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const STATUS_COLORS = {
  pending:     'bg-amber-50 text-amber-600 border-amber-200',
  confirmed:   'bg-sage-mist text-sage border-sage-mist',
  in_progress: 'bg-blue-50 text-blue-600 border-blue-200',
  completed:   'bg-green-50 text-green-600 border-green-200',
  cancelled:   'bg-red-50 text-red-500 border-red-200',
};

const DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];

const TABS = [
  { key: 'today',        label: "Today's Schedule" },
  { key: 'appointments', label: 'All Appointments'  },
  { key: 'reviews',      label: 'My Reviews'        },
  { key: 'availability', label: 'My Availability'   },
  { key: 'leave',        label: 'Leave Requests'    },
  { key: 'profile',      label: 'My Profile'        },
];

export default function StaffDashboardPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState('today');

  const [todayAppts,   setTodayAppts]   = useState([]);
  const [allAppts,     setAllAppts]     = useState([]);
  const [reviews,      setReviews]      = useState([]);
  const [staffProfile, setStaffProfile] = useState(null);
  const [availability, setAvailability] = useState([]);
  const [loading,      setLoading]      = useState(true);

  const [noteModal,  setNoteModal]  = useState(null); // appointment obj
  const [noteText,   setNoteText]   = useState('');
  const [leaveForm,  setLeaveForm]  = useState({ date: '', reason: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const [tRes, aRes, rRes, pRes] = await Promise.all([
          api.get('/staff/me/appointments?date=today'),
          api.get('/staff/me/appointments'),
          api.get('/staff/me/reviews'),
          api.get('/staff/me/profile'),
        ]);
        setTodayAppts(tRes.data.appointments || []);
        setAllAppts(aRes.data.appointments   || []);
        setReviews(rRes.data.reviews         || []);
        const prof = pRes.data.staff;
        setStaffProfile(prof);
        setAvailability(
          DAYS.map(day => {
            const existing = prof?.availability?.find(a => a.day === day);
            return existing || { day, isWorking: false, start: '09:00', end: '18:00', breakFrom: '', breakTo: '' };
          })
        );
      } catch { toast.error('Failed to load dashboard data.'); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  const handleStatusUpdate = async (apptId, status) => {
    try {
      await api.patch(`/appointments/${apptId}/staff-status`, { status, staffNote: noteText });
      setAllAppts(prev => prev.map(a => a._id === apptId ? { ...a, status } : a));
      setTodayAppts(prev => prev.map(a => a._id === apptId ? { ...a, status } : a));
      setNoteModal(null);
      setNoteText('');
      toast.success('Status updated ✓');
    } catch { toast.error('Failed to update status.'); }
  };

  const handleSaveAvailability = async () => {
    setSubmitting(true);
    try {
      await api.put('/staff/me/availability', { availability });
      toast.success('Availability saved ✓');
    } catch { toast.error('Failed to save availability.'); }
    finally { setSubmitting(false); }
  };

  const handleRequestLeave = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/staff/me/leave', leaveForm);
      const pRes = await api.get('/staff/me/profile');
      setStaffProfile(pRes.data.staff);
      setLeaveForm({ date: '', reason: '' });
      toast.success('Leave request submitted ✓');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to submit leave.'); }
    finally { setSubmitting(false); }
  };

  const cancelLeave = async (leaveId) => {
    try {
      await api.delete(`/staff/me/leave/${leaveId}`);
      setStaffProfile(prev => ({
        ...prev,
        leaveRequests: prev.leaveRequests.filter(l => l._id !== leaveId),
      }));
      toast.success('Leave request cancelled.');
    } catch { toast.error('Failed to cancel.'); }
  };

  if (loading) return (
    <div className="min-h-screen bg-cream flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-rose/30 border-t-rose rounded-full animate-spin"/>
    </div>
  );

  const todayStr = new Date().toLocaleDateString('en-PK', { weekday:'long', month:'long', day:'numeric' });

  return (
    <div className="min-h-screen bg-cream pt-8 pb-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="mb-8">
          <p className="section-label mb-1">Staff Portal</p>
          <h1 className="font-display text-3xl font-semibold text-text-dark">
            Welcome, {staffProfile?.firstName || user?.firstName} 🌿
          </h1>
          <p className="font-sans text-sm text-text-soft mt-1">{todayStr}</p>
        </div>

        {/* Quick stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Today's Appts",   value: todayAppts.filter(a => a.status !== 'cancelled').length, Icon: CalendarCheck, color: 'text-rose'    },
            { label: 'Total Assigned',  value: allAppts.length,   Icon: Calendar,    color: 'text-sage'        },
            { label: 'Completed',       value: allAppts.filter(a => a.status === 'completed').length, Icon: CheckCircle2, color: 'text-green-600' },
            { label: 'My Reviews',      value: reviews.length,    Icon: Star,        color: 'text-gold'        },
          ].map(({ label, value, Icon, color }) => (
            <div key={label} className="glass-panel p-5 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-cream-dark flex items-center justify-center shrink-0">
                <Icon size={18} className={color}/>
              </div>
              <div>
                <p className="font-display text-xl font-bold text-text-dark">{value}</p>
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

        {/* ── TODAY'S SCHEDULE ──────────────────────────────── */}
        {tab === 'today' && (
          <div className="space-y-4">
            {todayAppts.filter(a => a.status !== 'cancelled').length === 0 ? (
              <div className="text-center py-16">
                <CalendarCheck size={40} className="text-rose/30 mx-auto mb-3"/>
                <p className="font-display text-lg text-text-soft">No appointments today</p>
                <p className="font-sans text-sm text-text-soft mt-1">Enjoy your day off! 🌸</p>
              </div>
            ) : todayAppts.filter(a => a.status !== 'cancelled').map(appt => (
              <AppointmentCard key={appt._id} appt={appt}
                onUpdateStatus={() => { setNoteModal(appt); setNoteText(appt.staffNote || ''); }}/>
            ))}
          </div>
        )}

        {/* ── ALL APPOINTMENTS ──────────────────────────────── */}
        {tab === 'appointments' && (
          <div className="space-y-3">
            {allAppts.length === 0 ? (
              <div className="text-center py-16">
                <Calendar size={40} className="text-rose/30 mx-auto mb-3"/>
                <p className="font-display text-lg text-text-soft">No appointments assigned yet</p>
              </div>
            ) : allAppts.map(appt => (
              <AppointmentCard key={appt._id} appt={appt}
                onUpdateStatus={() => { setNoteModal(appt); setNoteText(appt.staffNote || ''); }}/>
            ))}
          </div>
        )}

        {/* ── MY REVIEWS ────────────────────────────────────── */}
        {tab === 'reviews' && (
          <div className="space-y-4">
            {reviews.length === 0 ? (
              <div className="text-center py-16">
                <Star size={40} className="text-gold/30 mx-auto mb-3"/>
                <p className="font-display text-lg text-text-soft">No reviews yet</p>
                <p className="font-sans text-sm text-text-soft mt-1">Complete appointments to receive client reviews.</p>
              </div>
            ) : (
              <>
                {/* Rating summary */}
                {reviews.length > 0 && (() => {
                  const avg = reviews.reduce((s, r) => s + r.rating, 0) / reviews.length;
                  return (
                    <div className="glass-panel p-5 flex items-center gap-6">
                      <div className="text-center shrink-0">
                        <p className="font-display text-4xl font-bold text-gold">{avg.toFixed(1)}</p>
                        <div className="flex gap-0.5 justify-center mt-1">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star key={i} size={12} className={i < Math.round(avg) ? 'text-gold fill-gold' : 'text-gold/20'}/>
                          ))}
                        </div>
                        <p className="font-sans text-xs text-text-soft mt-1">{reviews.length} reviews</p>
                      </div>
                      <div className="flex-1 space-y-1.5">
                        {[5,4,3,2,1].map(star => {
                          const cnt = reviews.filter(r => r.rating === star).length;
                          return (
                            <div key={star} className="flex items-center gap-2">
                              <span className="font-sans text-xs text-text-soft w-3">{star}</span>
                              <Star size={10} className="text-gold fill-gold shrink-0"/>
                              <div className="flex-1 h-1.5 bg-cream-dark rounded-full overflow-hidden">
                                <div className="h-full bg-gold rounded-full" style={{ width: `${(cnt/reviews.length)*100}%` }}/>
                              </div>
                              <span className="font-sans text-xs text-text-soft w-4">{cnt}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}

                {reviews.map(r => (
                  <div key={r._id} className="glass-panel p-5">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p className="font-sans text-sm font-semibold text-text-dark">{r.customer?.firstName} {r.customer?.lastName}</p>
                        <p className="font-sans text-xs text-text-soft">{new Date(r.createdAt).toLocaleDateString()}</p>
                      </div>
                      <div className="flex gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} size={12} className={i < r.rating ? 'text-gold fill-gold' : 'text-gold/20'}/>
                        ))}
                      </div>
                    </div>
                    {r.service && <p className="font-sans text-xs text-text-soft mb-2">Service: {r.service?.name}</p>}
                    <p className="font-sans text-sm text-text-mid italic">"{r.comment}"</p>
                    {r.adminReply && (
                      <div className="mt-3 p-3 rounded-xl bg-sage-mist/30 border border-sage-mist">
                        <p className="font-sans text-xs font-medium text-sage mb-1">Admin Reply</p>
                        <p className="font-sans text-xs text-text-mid">{r.adminReply}</p>
                      </div>
                    )}
                  </div>
                ))}
              </>
            )}
          </div>
        )}

        {/* ── MY AVAILABILITY ───────────────────────────────── */}
        {tab === 'availability' && (
          <div className="space-y-4">
            <div className="glass-panel p-6">
              <h3 className="font-display text-base font-semibold text-text-dark mb-5">Set Weekly Availability</h3>
              <div className="space-y-3">
                {availability.map((av, i) => (
                  <div key={av.day} className="grid grid-cols-12 gap-3 items-center py-3 border-b border-rose-blush/20 last:border-0">
                    <div className="col-span-3 flex items-center gap-2">
                      <input type="checkbox" checked={av.isWorking}
                        onChange={e => setAvailability(prev => prev.map((a, idx) => idx === i ? { ...a, isWorking: e.target.checked } : a))}
                        className="rounded border-rose-blush accent-sage"/>
                      <span className="font-sans text-sm text-text-dark">{av.day.slice(0, 3)}</span>
                    </div>
                    {av.isWorking ? (
                      <>
                        <div className="col-span-2">
                          <input type="time" value={av.start}
                            onChange={e => setAvailability(prev => prev.map((a, idx) => idx === i ? { ...a, start: e.target.value } : a))}
                            className="input-luxury text-xs py-1.5"/>
                        </div>
                        <span className="col-span-1 text-center font-sans text-xs text-text-soft">to</span>
                        <div className="col-span-2">
                          <input type="time" value={av.end}
                            onChange={e => setAvailability(prev => prev.map((a, idx) => idx === i ? { ...a, end: e.target.value } : a))}
                            className="input-luxury text-xs py-1.5"/>
                        </div>
                        <div className="col-span-2">
                          <input type="time" value={av.breakFrom} placeholder="Break"
                            onChange={e => setAvailability(prev => prev.map((a, idx) => idx === i ? { ...a, breakFrom: e.target.value } : a))}
                            className="input-luxury text-xs py-1.5"/>
                        </div>
                        <div className="col-span-2">
                          <input type="time" value={av.breakTo} placeholder="End"
                            onChange={e => setAvailability(prev => prev.map((a, idx) => idx === i ? { ...a, breakTo: e.target.value } : a))}
                            className="input-luxury text-xs py-1.5"/>
                        </div>
                      </>
                    ) : (
                      <div className="col-span-9">
                        <span className="font-sans text-xs text-text-soft italic">Day off</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <div className="mt-4 flex gap-3">
                <button onClick={handleSaveAvailability} disabled={submitting}
                  className="btn-sage py-3 text-sm justify-center flex-1 disabled:opacity-60">
                  {submitting ? 'Saving…' : 'Save Availability'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── LEAVE REQUESTS ────────────────────────────────── */}
        {tab === 'leave' && (
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="glass-panel p-6">
              <h3 className="font-display text-base font-semibold text-text-dark mb-4">Request Leave</h3>
              <form onSubmit={handleRequestLeave} className="space-y-3">
                <div>
                  <label className="font-sans text-xs text-text-soft block mb-1">Date</label>
                  <input type="date" value={leaveForm.date} min={new Date().toISOString().split('T')[0]}
                    onChange={e => setLeaveForm(d => ({ ...d, date: e.target.value }))}
                    required className="input-luxury text-sm"/>
                </div>
                <div>
                  <label className="font-sans text-xs text-text-soft block mb-1">Reason</label>
                  <textarea value={leaveForm.reason}
                    onChange={e => setLeaveForm(d => ({ ...d, reason: e.target.value }))}
                    required rows={3} placeholder="Brief reason for leave…"
                    className="input-luxury text-sm resize-none"/>
                </div>
                <button type="submit" disabled={submitting}
                  className="w-full btn-sage justify-center py-3 text-sm disabled:opacity-60">
                  {submitting ? 'Submitting…' : 'Submit Request'}
                </button>
              </form>
            </div>

            <div className="glass-panel p-6">
              <h3 className="font-display text-base font-semibold text-text-dark mb-4">My Requests</h3>
              {!staffProfile?.leaveRequests?.length ? (
                <div className="text-center py-8">
                  <AlertCircle size={32} className="text-text-soft/30 mx-auto mb-2"/>
                  <p className="font-sans text-sm text-text-soft">No leave requests yet.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {staffProfile.leaveRequests.map(lr => (
                    <div key={lr._id} className="flex items-start justify-between gap-3 py-3 border-b border-rose-blush/20 last:border-0">
                      <div>
                        <p className="font-sans text-sm font-medium text-text-dark">
                          {new Date(lr.date).toLocaleDateString()}
                        </p>
                        <p className="font-sans text-xs text-text-soft mt-0.5">{lr.reason}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className={`text-[10px] font-sans font-medium px-2 py-1 rounded-full border capitalize ${
                          lr.status === 'approved' ? 'bg-green-50 text-green-600 border-green-200' :
                          lr.status === 'denied'   ? 'bg-red-50 text-red-500 border-red-200' :
                          'bg-amber-50 text-amber-600 border-amber-200'
                        }`}>{lr.status}</span>
                        {lr.status === 'pending' && (
                          <button onClick={() => cancelLeave(lr._id)}
                            className="text-rose/50 hover:text-rose transition-colors">
                            <XCircle size={14}/>
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── MY PROFILE ────────────────────────────────────── */}
        {tab === 'profile' && staffProfile && (
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="glass-panel p-6">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 rounded-full bg-sage flex items-center justify-center text-white font-display text-2xl font-semibold shrink-0">
                  {staffProfile.firstName?.charAt(0)}
                </div>
                <div>
                  <p className="font-display text-xl font-semibold text-text-dark">
                    {staffProfile.firstName} {staffProfile.lastName}
                  </p>
                  <p className="font-sans text-sm text-text-soft capitalize">{staffProfile.role?.replace('_', ' ')}</p>
                  <div className="flex items-center gap-1 mt-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} size={11} className={i < Math.round(staffProfile.rating || 5) ? 'text-gold fill-gold' : 'text-gold/20'}/>
                    ))}
                    <span className="font-sans text-xs text-text-soft ml-1">({staffProfile.rating || 5})</span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                {[
                  { label: 'Email',       value: staffProfile.email           },
                  { label: 'Phone',       value: staffProfile.phone || '—'    },
                  { label: 'Experience',  value: `${staffProfile.experienceYears || 0} years` },
                  { label: 'Specialties', value: staffProfile.specialties?.join(', ') || '—' },
                ].map(({ label, value }) => (
                  <div key={label} className="flex justify-between py-2 border-b border-rose-blush/20 last:border-0">
                    <span className="font-sans text-xs text-text-soft">{label}</span>
                    <span className="font-sans text-xs font-medium text-text-dark capitalize">{value}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-panel p-6">
              <h3 className="font-display text-sm font-semibold text-text-dark mb-4">Performance Summary</h3>
              <div className="space-y-4">
                {[
                  { label: 'Total Appointments', value: allAppts.length,                                       color: 'bg-rose'   },
                  { label: 'Completed',          value: allAppts.filter(a => a.status==='completed').length,   color: 'bg-sage'   },
                  { label: 'Today',              value: todayAppts.filter(a=>a.status!=='cancelled').length,   color: 'bg-gold'   },
                  { label: 'Client Reviews',     value: reviews.length,                                        color: 'bg-violet-400' },
                ].map(({ label, value, color }) => (
                  <div key={label}>
                    <div className="flex justify-between mb-1">
                      <span className="font-sans text-xs text-text-mid">{label}</span>
                      <span className="font-sans text-xs font-bold text-text-dark">{value}</span>
                    </div>
                    <div className="h-1.5 bg-cream-dark rounded-full overflow-hidden">
                      <div className={`h-full ${color} rounded-full`}
                        style={{ width: `${allAppts.length > 0 ? Math.min(100,(value/Math.max(allAppts.length,1))*100) : 0}%` }}/>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

      </div>

      {/* ── NOTE / STATUS MODAL ───────────────────────────── */}
      {noteModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          onClick={e => e.target === e.currentTarget && setNoteModal(null)}>
          <div className="absolute inset-0 bg-text-dark/40 backdrop-blur-sm"/>
          <div className="relative w-full max-w-md glass-panel p-6 z-10 animate-scale-in">
            <h3 className="font-display text-lg font-semibold text-text-dark mb-1">Update Appointment</h3>
            <p className="font-sans text-sm text-text-soft mb-4">{noteModal.service?.name} · {noteModal.customer?.firstName}</p>
            <div className="mb-4">
              <label className="font-sans text-xs text-text-soft block mb-1">Staff Note (optional)</label>
              <textarea value={noteText} onChange={e => setNoteText(e.target.value)}
                rows={3} placeholder="Add a note for this appointment…"
                className="input-luxury text-sm resize-none"/>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {['in_progress', 'completed', 'cancelled'].map(s => (
                <button key={s} onClick={() => handleStatusUpdate(noteModal._id, s)}
                  className={`py-2.5 rounded-xl font-sans text-xs font-medium border transition-all capitalize ${
                    s === 'completed'   ? 'bg-green-50 text-green-700 border-green-200 hover:bg-green-100' :
                    s === 'cancelled'   ? 'bg-red-50 text-red-600 border-red-200 hover:bg-red-100' :
                    'bg-blue-50 text-blue-600 border-blue-200 hover:bg-blue-100'
                  }`}>
                  {s.replace('_', ' ')}
                </button>
              ))}
              <button onClick={() => setNoteModal(null)}
                className="py-2.5 rounded-xl font-sans text-xs font-medium border border-rose-blush text-text-soft hover:text-rose transition-colors">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function AppointmentCard({ appt, onUpdateStatus }) {
  return (
    <div className="glass-panel p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-2">
            <span className={`text-[10px] font-sans font-medium px-2.5 py-1 rounded-full border capitalize ${STATUS_COLORS[appt.status] || 'bg-cream-dark text-text-soft'}`}>
              {appt.status?.replace('_', ' ')}
            </span>
            <span className="font-sans text-xs text-text-soft">
              {appt.appointmentDate ? new Date(appt.appointmentDate).toLocaleDateString('en-PK', { weekday:'short', month:'short', day:'numeric' }) : '—'} · {appt.timeSlot}
            </span>
          </div>
          <p className="font-sans text-sm font-semibold text-text-dark">{appt.service?.name}</p>
          <p className="font-sans text-xs text-text-soft mt-0.5">
            {appt.customer?.firstName} {appt.customer?.lastName}
            {appt.locationType === 'home_visit' && ' · Home Visit'}
          </p>
          {appt.staffNote && (
            <div className="mt-2 flex items-start gap-1.5">
              <MessageSquare size={11} className="text-text-soft mt-0.5 shrink-0"/>
              <p className="font-sans text-xs text-text-soft italic">{appt.staffNote}</p>
            </div>
          )}
        </div>
        <div className="flex flex-col items-end gap-2 shrink-0">
          <p className="font-display text-sm font-semibold text-sage">PKR {appt.totalPrice?.toLocaleString()}</p>
          {!['completed', 'cancelled'].includes(appt.status) && (
            <button onClick={onUpdateStatus}
              className="font-sans text-xs text-sage border border-sage-mist px-3 py-1.5 rounded-lg hover:bg-sage-mist/40 transition-colors">
              Update Status
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
