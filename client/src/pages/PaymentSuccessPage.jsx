// PaymentSuccessPage.jsx
import { useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle, CalendarCheck, MapPin, Clock, ArrowRight, Sparkles } from 'lucide-react';

export default function PaymentSuccessPage() {
  const { state } = useLocation();
  const navigate  = useNavigate();
  const data      = state?.data;
  const pts       = state?.pointsEarned;
  const isAppt    = state?.type === 'appointment';

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center p-4 relative overflow-hidden">
      {/* Floating botanicals */}
      <div className="absolute top-20 left-10 text-6xl opacity-10 animate-float">🌿</div>
      <div className="absolute bottom-20 right-10 text-5xl opacity-10 animate-float" style={{animationDelay:'1s'}}>🌸</div>
      <div className="absolute top-1/3 right-20 text-4xl opacity-10 animate-float" style={{animationDelay:'0.5s'}}>✨</div>

      <div className="glass-panel p-10 max-w-md w-full text-center animate-scale-in">
        {/* Check icon */}
        <div className="w-20 h-20 rounded-full bg-sage-mist border-2 border-sage flex items-center justify-center mx-auto mb-6">
          <CheckCircle size={40} className="text-sage"/>
        </div>

        <h1 className="font-display text-3xl font-semibold text-text-dark mb-2">Your Order is Confirmed!</h1>
        <p className="font-sans text-sm text-text-soft mb-6">
          Thank you, {data?.customer?.firstName || 'Beautiful'}! Your {isAppt ? 'booking' : 'order'} has been confirmed.
        </p>

        {pts && (
          <div className="flex items-center justify-center gap-2 mb-5 py-2.5 px-5 rounded-full bg-gold-pale border border-gold/20 mx-auto w-fit">
            <Sparkles size={14} className="text-gold"/>
            <span className="font-sans text-sm text-gold font-medium">+{pts} Loyalty Points Earned!</span>
          </div>
        )}

        {/* Details */}
        {isAppt && data && (
          <div className="grid grid-cols-2 gap-4 text-left mb-6">
            {[
              { label: 'Booking ID', value: `GH-${data._id?.slice(-8).toUpperCase()}`, Icon: null },
              { label: 'Location', value: 'GlowHaven Spa & Salon', Icon: MapPin },
              { label: 'Date & Time', value: data.appointmentDate ? `${new Date(data.appointmentDate).toLocaleDateString()} ${data.timeSlot}` : '—', Icon: CalendarCheck },
              { label: 'Total Paid', value: `PKR ${data.totalPrice?.toLocaleString() || 0}`, Icon: null },
            ].map(({ label, value, Icon }, i) => (
              <div key={i} className="bg-cream-dark/50 rounded-xl p-3">
                <p className="font-sans text-[10px] text-text-soft uppercase tracking-wider mb-1">{label}</p>
                <p className="font-sans text-xs font-medium text-text-dark flex items-center gap-1">
                  {Icon && <Icon size={11} className="text-rose shrink-0"/>} {value}
                </p>
              </div>
            ))}
          </div>
        )}

        <p className="font-sans text-xs text-text-soft mb-7">
          You will receive a confirmation {isAppt ? 'SMS and email' : 'email'} shortly.
        </p>

        <div className="flex gap-3">
          <button onClick={() => navigate('/dashboard')} className="flex-1 btn-sage justify-center text-sm">
            View My {isAppt ? 'Bookings' : 'Orders'} <ArrowRight size={14}/>
          </button>
          <button onClick={() => navigate('/')} className="flex-1 btn-outline justify-center text-sm">
            Back to Home
          </button>
        </div>
      </div>
    </div>
  );
}
