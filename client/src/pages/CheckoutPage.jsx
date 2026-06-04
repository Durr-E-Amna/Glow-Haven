import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { Lock, Shield, CalendarCheck, MapPin, Clock, CreditCard, ChevronRight, Banknote } from 'lucide-react';
import { api } from '../context/AuthContext';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';

export default function CheckoutPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const stripe   = useStripe();
  const elements = useElements();
  const { user } = useAuth();
  const { items: cartItems, total: cartTotal, clearCart } = useCart();

  const state  = location.state || {};
  const isAppt = state.type === 'appointment';
  const appt   = state.appointment;

  const [paymentMethod, setPaymentMethod] = useState('online');
  const [clientSecret,  setClientSecret]  = useState('');
  const [amountPkr,     setAmountPkr]     = useState(0);
  const [amountUsd,     setAmountUsd]     = useState('');
  const [orderId,       setOrderId]       = useState('');
  const [processing,    setProcessing]    = useState(false);
  const [cardError,     setCardError]     = useState('');

  const { register } = useForm({
    defaultValues: {
      firstName: user?.firstName,
      lastName:  user?.lastName,
      email:     user?.email,
      phone:     user?.phone,
    },
  });

  // Only create the Order record here (not the Stripe intent — that's lazy).
  // Amount is derived from local data so the page renders immediately.
  useEffect(() => {
    const init = async () => {
      if (isAppt && appt) {
        setAmountPkr(appt.totalPrice || 0);
        setOrderId(appt._id);
      } else if (cartItems.length > 0) {
        const { data: orderData } = await api.post('/orders', {
          items: cartItems.map(i => ({ productId: i.product._id, quantity: i.quantity })),
          shippingAddress: {},
        });
        setOrderId(orderData.order._id);
        setAmountPkr(orderData.order.totalAmount || cartTotal);
      }
    };
    init().catch(() => toast.error('Failed to initialize checkout.'));
  }, []);

  // ── Online pay: lazy-create Stripe intent then charge ───────────────────────
  const handleOnlinePay = async () => {
    if (!stripe || !elements) {
      toast.error('Payment processor not ready. Please refresh.');
      return;
    }
    setProcessing(true);
    setCardError('');

    try {
      // Create the Stripe intent only when actually needed
      let secret = clientSecret;
      if (!secret) {
        const { data } = await api.post('/payments/create-intent', {
          type: isAppt ? 'appointment' : 'order',
          id:   orderId,
        });
        secret = data.clientSecret;
        setClientSecret(secret);
        setAmountUsd(data.amountUsd);
      }

      const { error, paymentIntent } = await stripe.confirmCardPayment(secret, {
        payment_method: { card: elements.getElement(CardElement) },
      });

      if (error) {
        setCardError(error.message);
        setProcessing(false);
        toast.error(error.message);
        return;
      }

      if (paymentIntent.status === 'succeeded') {
        const res = await api.post('/payments/confirm', {
          paymentIntentId: paymentIntent.id,
          type: isAppt ? 'appointment' : 'order',
          id:   orderId,
        });
        if (!isAppt) clearCart();
        navigate('/payment-success', {
          state: {
            type:         isAppt ? 'appointment' : 'order',
            data:         isAppt ? res.data.appointment : res.data.order,
            pointsEarned: res.data.pointsEarned,
          },
        });
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Payment failed. Please try again.');
      setProcessing(false);
    }
  };

  // ── Salon pay: skip Stripe entirely, navigate to confirmation ────────────────
  const handleSalonPay = () => {
    setProcessing(true);
    if (!isAppt) clearCart();
    navigate('/payment-success', {
      state: {
        type:        isAppt ? 'appointment' : 'order',
        data:        isAppt ? appt : { _id: orderId },
        pointsEarned: 0,
        payAtSalon:  true,
      },
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (paymentMethod === 'salon') handleSalonPay();
    else handleOnlinePay();
  };

  const radioCard = (selected) =>
    selected
      ? 'border-2 border-sage bg-sage-mist/20'
      : 'border border-border bg-white';

  return (
    <div className="min-h-screen bg-cream pt-8 pb-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl font-semibold text-text-dark mb-2">Checkout</h1>

        {/* Breadcrumb */}
        <div className="flex items-center gap-2 mb-8">
          {['Cart', 'Checkout', 'Payment'].map((b, i) => (
            <span key={i} className="flex items-center gap-2">
              {i > 0 && <ChevronRight size={12} className="text-text-soft" />}
              <span className={`font-sans text-xs ${i === 2 ? 'text-sage font-medium' : 'text-text-soft'}`}>{b}</span>
            </span>
          ))}
        </div>

        <div className="grid lg:grid-cols-5 gap-8">
          {/* Left */}
          <div className="lg:col-span-3 space-y-5">

            {/* Contact info */}
            <div className="glass-panel p-6">
              <h3 className="font-sans text-sm font-semibold text-text-dark mb-4">1. Contact Information</h3>
              <div className="grid grid-cols-2 gap-3 mb-3">
                <input {...register('firstName')} placeholder="First Name" className="input-luxury" />
                <input {...register('email')}     placeholder="Email Address" className="input-luxury" />
              </div>
              <input {...register('phone')} placeholder="+92 300 1234567" className="input-luxury" />
            </div>

            {/* Appointment details */}
            {isAppt && appt && (
              <div className="glass-panel p-6">
                <h3 className="font-sans text-sm font-semibold text-text-dark mb-4">2. Appointment Details</h3>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 font-sans text-sm text-text-soft">
                    <CalendarCheck size={14} className="text-sage shrink-0" />
                    {appt.appointmentDate ? new Date(appt.appointmentDate).toDateString() : 'Selected Date'} · {appt.timeSlot}
                  </div>
                  <div className="flex items-center gap-2 font-sans text-sm text-text-soft">
                    <MapPin size={14} className="text-sage shrink-0" />
                    {appt.locationType === 'home_visit'
                      ? `Home Visit — ${appt.address?.city || ''}`
                      : 'GlowHaven Spa & Salon'}
                  </div>
                  {appt.service?.duration && (
                    <div className="flex items-center gap-2 font-sans text-sm text-text-soft">
                      <Clock size={14} className="text-sage shrink-0" />
                      {appt.service.duration} minutes
                    </div>
                  )}
                </div>
                <div className="mt-3">
                  <input placeholder="Add Special Request (Optional)" className="input-luxury text-xs" />
                </div>
              </div>
            )}

            {/* Payment method */}
            <div className="glass-panel p-6">
              <h3 className="font-sans text-sm font-semibold text-text-dark mb-4">
                {isAppt ? '3.' : '2.'} Payment Method
              </h3>

              <div className="space-y-3">
                {/* Pay Online */}
                <label
                  className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all ${radioCard(paymentMethod === 'online')}`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="online"
                    checked={paymentMethod === 'online'}
                    onChange={() => setPaymentMethod('online')}
                    className="accent-sage"
                  />
                  <CreditCard size={16} className="text-sage" />
                  <div>
                    <p className="font-sans text-sm text-text-dark font-medium">Pay Online</p>
                    <p className="font-sans text-xs text-text-soft">Secure card payment via Stripe</p>
                  </div>
                  <div className="ml-auto flex items-center gap-1.5">
                    {['VISA', 'MC', 'RuPay'].map(b => (
                      <span key={b} className="font-sans text-[9px] font-bold px-2 py-0.5 rounded border border-border text-text-soft">{b}</span>
                    ))}
                  </div>
                </label>

                {/* Pay at Salon */}
                <label
                  className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all ${radioCard(paymentMethod === 'salon')}`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="salon"
                    checked={paymentMethod === 'salon'}
                    onChange={() => setPaymentMethod('salon')}
                    className="accent-sage"
                  />
                  <Banknote size={16} className="text-text-soft" />
                  <div>
                    <p className="font-sans text-sm text-text-dark font-medium">Pay at Salon</p>
                    <p className="font-sans text-xs text-text-soft">Cash or card on arrival — no charge now</p>
                  </div>
                </label>
              </div>

              {/* Stripe card input — only for online */}
              {paymentMethod === 'online' && (
                <div className="mt-5 space-y-3">
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
                    <p className="font-sans text-xs text-amber-700 font-medium">🧪 Test Mode</p>
                    <p className="font-sans text-xs text-amber-600">
                      Card: 4242 4242 4242 4242 · Any future date · Any CVC
                    </p>
                  </div>
                  <div className="input-luxury">
                    <CardElement
                      options={{
                        style: {
                          base: {
                            fontSize: '14px',
                            color: '#2C3E2D',
                            fontFamily: '"DM Sans", sans-serif',
                            '::placeholder': { color: '#A09485' },
                          },
                          invalid: { color: '#C4845A' },
                        },
                      }}
                    />
                  </div>
                  {cardError && <p className="font-sans text-xs text-rose">{cardError}</p>}
                </div>
              )}

              {/* Pay at salon info */}
              {paymentMethod === 'salon' && (
                <div className="mt-5 bg-sage-mist/30 border border-sage/20 rounded-xl p-4">
                  <p className="font-sans text-xs text-sage font-medium mb-1">✓ Booking Confirmed Immediately</p>
                  <p className="font-sans text-xs text-text-soft">
                    Your appointment will be reserved. Please arrive 5 minutes early and pay at the front desk.
                  </p>
                </div>
              )}

              {/* Submit button */}
              <button
                onClick={handleSubmit}
                disabled={paymentMethod === 'online' ? (!stripe || !elements || processing) : processing}
                className="w-full btn-rose justify-center py-4 mt-5 text-sm disabled:opacity-50"
              >
                {processing ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Processing…
                  </span>
                ) : paymentMethod === 'salon' ? (
                  <><Banknote size={15} /> Confirm Booking — Pay at Salon</>
                ) : (
                  <>
                    <Lock size={15} /> Pay PKR {amountPkr.toLocaleString()}
                    {amountUsd && <span className="text-xs opacity-70">(${amountUsd} USD)</span>}
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right — Order summary */}
          <div className="lg:col-span-2">
            <div className="glass-panel p-6 sticky top-24">
              <h3 className="font-display text-lg font-semibold text-text-dark mb-5">Order Summary</h3>
              <div className="space-y-3 mb-4 text-sm font-sans">
                {isAppt ? (
                  <div className="flex justify-between">
                    <span className="text-text-soft">{appt?.service?.name || 'Service'}</span>
                    <span className="text-text-dark">PKR {(appt?.basePrice || 0).toLocaleString()}</span>
                  </div>
                ) : (
                  cartItems.map(({ product, quantity }) => (
                    <div key={product._id} className="flex justify-between">
                      <span className="text-text-soft truncate mr-2">{product.name} ×{quantity}</span>
                      <span className="text-text-dark shrink-0">PKR {(product.price * quantity).toLocaleString()}</span>
                    </div>
                  ))
                )}
                {appt?.surcharge > 0 && (
                  <div className="flex justify-between">
                    <span className="text-text-soft">Home Visit Surcharge</span>
                    <span className="text-text-dark">+ PKR {appt.surcharge.toLocaleString()}</span>
                  </div>
                )}
                <div className="border-t border-border/50 pt-3 flex justify-between items-center">
                  <span className="font-medium text-text-dark">Total</span>
                  <span className="font-display text-xl font-bold text-rose">
                    PKR {amountPkr.toLocaleString()}
                  </span>
                </div>
              </div>

              {paymentMethod === 'salon' && (
                <div className="mb-4 text-center">
                  <span className="font-sans text-xs text-sage font-medium bg-sage-mist/40 px-3 py-1 rounded-full">
                    Due at Salon
                  </span>
                </div>
              )}

              <div className="space-y-2 pt-3 border-t border-border/30">
                {[
                  { Icon: Shield, text: 'Your personal information is 100% protected' },
                  { Icon: Lock,   text: paymentMethod === 'online' ? 'Card details encrypted via Stripe' : 'No payment details required — pay on arrival' },
                ].map(({ Icon, text }, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <Icon size={12} className="text-sage mt-0.5 shrink-0" />
                    <p className="font-sans text-[11px] text-text-soft">{text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
