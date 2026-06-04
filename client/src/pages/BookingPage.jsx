import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CalendarCheck, Clock, MapPin, Home, Building2, User, ChevronLeft, Star, Check } from 'lucide-react';
import { api } from '../context/AuthContext';
import { useForm } from 'react-hook-form';
import { format, addDays } from 'date-fns';
import toast from 'react-hot-toast';

const TIME_SLOTS = ['9:00 AM','10:00 AM','11:00 AM','12:00 PM','1:00 PM','2:00 PM','3:00 PM','4:00 PM','5:00 PM','6:00 PM','7:00 PM'];

export default function BookingPage() {
  const { serviceId } = useParams();
  const navigate      = useNavigate();
  const [service,  setService]  = useState(null);
  const [staff,    setStaff]    = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState('');
  const [locationType, setLocationType]   = useState('in_salon');
  const [selectedDate, setSelectedDate]   = useState(format(new Date(), 'yyyy-MM-dd'));
  const [selectedSlot, setSelectedSlot]   = useState('');
  const [step, setStep] = useState(1); // 1=details, 2=address

  const { register, handleSubmit, watch, formState: { errors } } = useForm();

  useEffect(() => {
    Promise.all([
      api.get(`/services/${serviceId}`),
      api.get('/staff'),
    ]).then(([sRes, stRes]) => {
      setService(sRes.data.service);
      setStaff(stRes.data.staff || []);
      setLoading(false);
    }).catch(() => { toast.error('Failed to load service.'); navigate('/services'); });
  }, [serviceId]);

  const surcharge   = locationType === 'home_visit' ? (service?.homeSurcharge || 2000) : 0;
  const totalPrice  = (service?.price || 0) + surcharge;

  const onSubmit = async (data) => {
    if (!selectedSlot) { toast.error('Please select a time slot.'); return; }
    setSubmitting(true);
    try {
      const res = await api.post('/appointments', {
        serviceId,
        staffId: selectedStaff || undefined,
        appointmentDate: selectedDate,
        timeSlot: selectedSlot,
        locationType,
        address: locationType === 'home_visit' ? { line1: data.address, city: data.city } : undefined,
        specialRequests: data.specialRequests,
      });
      toast.success('Appointment created! Proceed to payment ✨');
      navigate('/checkout', { state: { type: 'appointment', id: res.data.appointment._id, appointment: res.data.appointment } });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-cream">
      <div className="w-8 h-8 border-2 border-rose/30 border-t-rose rounded-full animate-spin"/>
    </div>
  );

  return (
    <div className="min-h-screen bg-cream pt-8 pb-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back */}
        <button onClick={() => navigate('/services')}
          className="flex items-center gap-2 text-text-soft hover:text-sage font-sans text-sm mb-7 transition-colors group">
          <ChevronLeft size={16} className="group-hover:-translate-x-1 transition-transform"/> Back to Services
        </button>

        <div className="grid lg:grid-cols-5 gap-8">
          {/* Form */}
          <div className="lg:col-span-3">
            <div className="glass-panel p-8">
              <h1 className="font-display text-2xl font-semibold text-text-dark mb-1">Book {service.name}</h1>
              <p className="font-sans text-sm text-text-soft mb-7">Complete the form below to confirm your booking.</p>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-7">
                {/* Location Type */}
                <div>
                  <h3 className="font-sans text-sm font-medium text-text-dark mb-3 flex items-center gap-2">
                    <MapPin size={15} className="text-rose"/> Service Location
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { key:'in_salon',   label:'In Salon',   sub:'Visit our sanctuary', Icon: Building2, surcharge: 0 },
                      { key:'home_visit', label:'Home Visit',  sub:`+PKR ${(service.homeSurcharge||2000).toLocaleString()} surcharge`, Icon: Home, surcharge: service.homeSurcharge||2000, disabled: !service.availableForHome },
                    ].map(({ key, label, sub, Icon, surcharge: sc, disabled }) => (
                      <button type="button" key={key} disabled={disabled}
                        onClick={() => !disabled && setLocationType(key)}
                        className={`relative p-4 rounded-2xl border-2 text-left transition-all duration-200 ${
                          disabled ? 'opacity-40 cursor-not-allowed border-cream-deep bg-cream-dark/30' :
                          locationType === key ? 'border-sage bg-sage-mist/30' : 'border-rose-blush bg-white hover:border-rose-light'
                        }`}>
                        {locationType === key && !disabled && (
                          <div className="absolute top-2.5 right-2.5 w-5 h-5 rounded-full bg-sage flex items-center justify-center">
                            <Check size={11} className="text-white"/>
                          </div>
                        )}
                        <Icon size={18} className={`mb-2 ${locationType===key ? 'text-sage' : 'text-text-soft'}`}/>
                        <p className="font-sans text-sm font-medium text-text-dark">{label}</p>
                        <p className="font-sans text-xs text-text-soft mt-0.5">{sub}</p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Date */}
                <div>
                  <h3 className="font-sans text-sm font-medium text-text-dark mb-3 flex items-center gap-2">
                    <CalendarCheck size={15} className="text-rose"/> Appointment Date
                  </h3>
                  <input type="date" value={selectedDate} min={format(new Date(),'yyyy-MM-dd')}
                    onChange={e => { setSelectedDate(e.target.value); setSelectedSlot(''); }}
                    className="input-luxury"/>
                </div>

                {/* Time slots */}
                <div>
                  <h3 className="font-sans text-sm font-medium text-text-dark mb-3 flex items-center gap-2">
                    <Clock size={15} className="text-rose"/> Select Time
                  </h3>
                  <div className="grid grid-cols-4 gap-2">
                    {TIME_SLOTS.map(slot => (
                      <button type="button" key={slot} onClick={() => setSelectedSlot(slot)}
                        className={`py-2 px-2 rounded-xl font-sans text-xs font-medium transition-all duration-200 ${
                          selectedSlot === slot ? 'bg-rose text-white shadow-glow' : 'bg-white border border-rose-blush text-text-mid hover:border-rose hover:text-rose'
                        }`}>
                        {slot}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Staff */}
                {staff.length > 0 && (
                  <div>
                    <h3 className="font-sans text-sm font-medium text-text-dark mb-3 flex items-center gap-2">
                      <User size={15} className="text-rose"/> Select Therapist (Optional)
                    </h3>
                    <div className="flex gap-3 overflow-x-auto pb-2">
                      <button type="button" onClick={() => setSelectedStaff('')}
                        className={`shrink-0 flex flex-col items-center gap-1.5 p-3 rounded-2xl border transition-all w-20 ${
                          !selectedStaff ? 'border-sage bg-sage-mist/30' : 'border-rose-blush bg-white hover:border-rose/40'
                        }`}>
                        <div className="w-12 h-12 rounded-full bg-cream-dark flex items-center justify-center">
                          <User size={18} className="text-text-soft"/>
                        </div>
                        <p className="font-sans text-[10px] text-text-soft text-center">Any Expert</p>
                      </button>
                      {staff.map(s => (
                        <button type="button" key={s._id} onClick={() => setSelectedStaff(s._id)}
                          className={`shrink-0 flex flex-col items-center gap-1.5 p-3 rounded-2xl border transition-all w-20 ${
                            selectedStaff === s._id ? 'border-sage bg-sage-mist/30' : 'border-rose-blush bg-white hover:border-rose/40'
                          }`}>
                          <div className="w-12 h-12 rounded-full overflow-hidden border border-rose-blush">
                            <img src={`https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=100&q=80`}
                              alt={s.firstName} className="w-full h-full object-cover"/>
                          </div>
                          <p className="font-sans text-[10px] text-text-dark text-center leading-tight">{s.firstName}</p>
                          <div className="flex gap-0.5">
                            {Array.from({length:5}).map((_,j) => <Star key={j} size={7} className="text-gold fill-gold"/>)}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Home address */}
                {locationType === 'home_visit' && (
                  <div className="space-y-3 p-4 rounded-2xl bg-cream-dark/50 border border-rose-blush/30">
                    <h3 className="font-sans text-sm font-medium text-text-dark flex items-center gap-2">
                      <Home size={14} className="text-rose"/> Service Address
                    </h3>
                    <input {...register('address', { required: locationType==='home_visit' })}
                      placeholder="Full address" className="input-luxury"/>
                    <input {...register('city', { required: locationType==='home_visit' })}
                      placeholder="City" className="input-luxury"/>
                  </div>
                )}

                {/* Special requests */}
                <div>
                  <label className="font-sans text-sm text-text-soft mb-1.5 block">Special Requests (Optional)</label>
                  <textarea {...register('specialRequests')} rows={3}
                    placeholder="Any allergies, preferences, or special notes…"
                    className="input-luxury resize-none"/>
                </div>

                <button type="submit" disabled={submitting || !selectedSlot}
                  className="w-full btn-sage justify-center py-4 text-sm disabled:opacity-50">
                  {submitting ? (
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>
                      Creating Appointment…
                    </span>
                  ) : (
                    <><CalendarCheck size={16}/> Proceed to Payment</>
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* Order summary */}
          <div className="lg:col-span-2">
            <div className="glass-panel p-6 sticky top-24">
              <h3 className="font-display text-lg font-semibold text-text-dark mb-5">Order Summary</h3>
              <div className="rounded-xl overflow-hidden mb-4">
                <img src="https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=500&q=80"
                  alt={service.name} className="w-full h-36 object-cover"/>
              </div>
              <div className="space-y-3 text-sm font-sans mb-4">
                <div className="flex justify-between">
                  <span className="text-text-soft">Service</span>
                  <span className="text-text-dark font-medium">{service.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-soft">Duration</span>
                  <span className="text-text-dark">{service.duration} mins</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-soft">Base Price</span>
                  <span className="text-text-dark">PKR {service.price.toLocaleString()}</span>
                </div>
                {surcharge > 0 && (
                  <div className="flex justify-between">
                    <span className="text-text-soft">Home Visit</span>
                    <span className="text-text-dark">+ PKR {surcharge.toLocaleString()}</span>
                  </div>
                )}
                <div className="border-t border-rose-blush/30 pt-3 flex justify-between items-center">
                  <span className="font-medium text-text-dark">Total</span>
                  <span className="font-display text-xl font-bold text-rose">PKR {totalPrice.toLocaleString()}</span>
                </div>
              </div>
              {service.includes?.length > 0 && (
                <div>
                  <p className="font-sans text-xs font-medium text-text-soft uppercase tracking-wider mb-2">Includes</p>
                  <ul className="space-y-1">
                    {service.includes.map((inc, i) => (
                      <li key={i} className="flex items-center gap-2 font-sans text-xs text-text-mid">
                        <Check size={11} className="text-sage shrink-0"/> {inc}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
