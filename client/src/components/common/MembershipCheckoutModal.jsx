import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Check, CreditCard, Banknote, Lock, Sparkles, Shield, ArrowLeft, Crown } from 'lucide-react';
import { useStripe, useElements, CardElement } from '@stripe/react-stripe-js';
import { api } from '../../context/AuthContext';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function MembershipCheckoutModal({ plan, isOpen, onClose }) {
  const { user } = useAuth();
  const navigate  = useNavigate();
  const stripe    = useStripe();
  const elements  = useElements();

  const [step,          setStep]          = useState('review');
  const [payMethod,     setPayMethod]     = useState('salon');
  const [processing,    setProcessing]    = useState(false);
  const [cardError,     setCardError]     = useState('');

  if (!isOpen || !plan) return null;

  const reset = () => {
    setStep('review');
    setPayMethod('salon');
    setProcessing(false);
    setCardError('');
  };

  const handleClose = () => { reset(); onClose(); };

  const handlePayment = async () => {
    setProcessing(true);
    setCardError('');
    try {
      if (payMethod === 'salon') {
        await api.post('/memberships/subscribe', { plan: plan.key });
        setStep('success');
      } else {
        if (!stripe || !elements) {
          toast.error('Payment processor not ready. Please refresh.');
          setProcessing(false);
          return;
        }
        const { data } = await api.post('/payments/create-intent', {
          type: 'membership',
          id: plan.key,
        });
        const { error, paymentIntent } = await stripe.confirmCardPayment(data.clientSecret, {
          payment_method: { card: elements.getElement(CardElement) },
        });
        if (error) {
          setCardError(error.message);
          setProcessing(false);
          return;
        }
        if (paymentIntent.status === 'succeeded') {
          await api.post('/payments/confirm', {
            paymentIntentId: paymentIntent.id,
            type: 'membership',
            id: plan.key,
          });
          setStep('success');
        }
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong. Please try again.');
      setProcessing(false);
    }
  };

  const radioCard = (selected) =>
    selected ? 'border-2 border-sage bg-sage-mist/20' : 'border border-border bg-white';

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      onClick={e => { if (e.target === e.currentTarget) handleClose(); }}
    >
      <div className="absolute inset-0 bg-text-dark/40 backdrop-blur-sm animate-fade-in" />

      <div className="relative w-full max-w-md bg-cream rounded-3xl shadow-luxury overflow-hidden z-10 animate-scale-in">

        {/* ── STEP 1: REVIEW ────────────────────────────────── */}
        {step === 'review' && (
          <div>
            <div className="px-7 pt-7 pb-5 border-b border-border/40">
              <button onClick={handleClose} className="absolute top-5 right-5 w-8 h-8 rounded-full bg-cream-dark flex items-center justify-center text-text-soft hover:text-sage transition-colors">
                <X size={15} />
              </button>
              <div className="flex items-center gap-3 mb-1">
                <span className="text-2xl">{plan.icon}</span>
                <div>
                  <p className="font-sans text-xs text-text-soft uppercase tracking-widest">Membership Plan</p>
                  <h2 className="font-display text-xl font-semibold text-text-dark">{plan.name}</h2>
                </div>
              </div>
              <p className="font-sans text-xs text-text-soft">{plan.tagline}</p>
            </div>

            <div className="px-7 py-5">
              <div className="flex items-end gap-1 mb-5">
                <span className="font-display text-3xl font-bold text-sage">PKR {plan.price.toLocaleString()}</span>
                <span className="font-sans text-sm text-text-soft mb-1"> / month</span>
              </div>

              <p className="font-sans text-xs font-semibold text-text-soft uppercase tracking-wider mb-3">What's included</p>
              <ul className="space-y-2 mb-7">
                {plan.perks.map((perk, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <div className="w-4 h-4 rounded-full bg-sage-mist flex items-center justify-center shrink-0 mt-0.5">
                      <Check size={10} className="text-sage" />
                    </div>
                    <span className="font-sans text-sm text-text-mid">{perk}</span>
                  </li>
                ))}
              </ul>

              <div className="space-y-2 text-xs font-sans text-text-soft border-t border-border/40 pt-4 mb-6">
                <div className="flex items-center gap-2"><Shield size={11} className="text-sage shrink-0" /> Cancel or pause anytime from your dashboard</div>
                <div className="flex items-center gap-2"><Lock size={11} className="text-sage shrink-0" /> Your personal information is 100% protected</div>
              </div>

              <button
                onClick={() => setStep('payment')}
                className="w-full btn-sage justify-center py-3.5 text-sm"
              >
                Continue to Payment <Crown size={14} />
              </button>
            </div>
          </div>
        )}

        {/* ── STEP 2: PAYMENT ───────────────────────────────── */}
        {step === 'payment' && (
          <div>
            <div className="px-7 pt-7 pb-5 border-b border-border/40">
              <button onClick={() => setStep('review')} className="absolute top-5 left-5 w-8 h-8 rounded-full bg-cream-dark flex items-center justify-center text-text-soft hover:text-sage transition-colors">
                <ArrowLeft size={15} />
              </button>
              <button onClick={handleClose} className="absolute top-5 right-5 w-8 h-8 rounded-full bg-cream-dark flex items-center justify-center text-text-soft hover:text-sage transition-colors">
                <X size={15} />
              </button>
              <p className="font-sans text-center text-xs text-text-soft uppercase tracking-widest mb-1 mt-1">Payment</p>
              <h2 className="font-display text-center text-lg font-semibold text-text-dark">
                {plan.name} Membership
              </h2>
              <p className="font-sans text-center text-sm font-medium text-sage">
                PKR {plan.price.toLocaleString()} / month
              </p>
            </div>

            <div className="px-7 py-5 space-y-3">
              {/* Pay Online */}
              <label className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all ${radioCard(payMethod === 'online')}`}>
                <input type="radio" name="payMethod" value="online" checked={payMethod === 'online'} onChange={() => setPayMethod('online')} className="accent-sage" />
                <CreditCard size={16} className="text-sage shrink-0" />
                <div>
                  <p className="font-sans text-sm text-text-dark font-medium">Pay Online</p>
                  <p className="font-sans text-xs text-text-soft">Secure card payment via Stripe</p>
                </div>
              </label>

              {/* Pay at Salon */}
              <label className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all ${radioCard(payMethod === 'salon')}`}>
                <input type="radio" name="payMethod" value="salon" checked={payMethod === 'salon'} onChange={() => setPayMethod('salon')} className="accent-sage" />
                <Banknote size={16} className="text-text-soft shrink-0" />
                <div>
                  <p className="font-sans text-sm text-text-dark font-medium">Pay at Salon</p>
                  <p className="font-sans text-xs text-text-soft">Activate now — pay on your first visit</p>
                </div>
              </label>

              {/* Stripe card for online */}
              {payMethod === 'online' && (
                <div className="space-y-2 pt-1">
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-2.5">
                    <p className="font-sans text-xs text-amber-700 font-medium">🧪 Test Mode</p>
                    <p className="font-sans text-xs text-amber-600">Card: 4242 4242 4242 4242 · Any future date · Any CVC</p>
                  </div>
                  <div className="input-luxury">
                    <CardElement options={{ style: { base: { fontSize: '14px', color: '#2C3E2D', fontFamily: '"DM Sans", sans-serif', '::placeholder': { color: '#A09485' } }, invalid: { color: '#C4845A' } } }} />
                  </div>
                  {cardError && <p className="font-sans text-xs text-rose">{cardError}</p>}
                </div>
              )}

              {payMethod === 'salon' && (
                <div className="bg-sage-mist/30 border border-sage/20 rounded-xl p-3">
                  <p className="font-sans text-xs text-sage font-medium mb-1">✓ Membership Activated Immediately</p>
                  <p className="font-sans text-xs text-text-soft">Your benefits start right away. Pay your first month when you visit us next.</p>
                </div>
              )}

              <button
                onClick={handlePayment}
                disabled={processing || (payMethod === 'online' && (!stripe || !elements))}
                className="w-full btn-rose justify-center py-4 text-sm disabled:opacity-50 mt-1"
              >
                {processing ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Activating…
                  </span>
                ) : payMethod === 'salon' ? (
                  <><Sparkles size={14} /> Activate Membership</>
                ) : (
                  <><Lock size={14} /> Pay PKR {plan.price.toLocaleString()}</>
                )}
              </button>
            </div>
          </div>
        )}

        {/* ── STEP 3: SUCCESS ───────────────────────────────── */}
        {step === 'success' && (
          <div className="px-7 py-10 text-center">
            <div className="w-16 h-16 rounded-full bg-sage-mist flex items-center justify-center mx-auto mb-5">
              <Sparkles size={28} className="text-sage" />
            </div>
            <h2 className="font-display text-2xl font-semibold text-text-dark mb-2">
              Welcome to the {plan.name} Family!
            </h2>
            <p className="font-sans text-sm text-text-soft mb-1">
              Your <strong className="text-sage">{plan.name}</strong> membership is now active.
            </p>
            <p className="font-sans text-xs text-text-soft mb-6">
              PKR {plan.price.toLocaleString()} / month · Renews monthly
            </p>

            <div className="bg-cream-dark/50 border border-border/40 rounded-2xl p-4 text-left mb-7 space-y-2">
              {plan.perks.slice(0, 3).map((perk, i) => (
                <div key={i} className="flex items-center gap-2">
                  <Check size={12} className="text-sage shrink-0" />
                  <span className="font-sans text-xs text-text-mid">{perk}</span>
                </div>
              ))}
              {plan.perks.length > 3 && (
                <p className="font-sans text-xs text-text-soft pl-5">+ {plan.perks.length - 3} more perks</p>
              )}
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => { handleClose(); navigate('/dashboard'); }}
                className="flex-1 btn-sage justify-center py-3 text-sm"
              >
                View Dashboard
              </button>
              <button onClick={handleClose} className="flex-1 btn-outline justify-center py-3 text-sm">
                Continue Shopping
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
