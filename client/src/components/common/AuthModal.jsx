import { useState, useEffect } from 'react';
import { X, Eye, EyeOff, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';

export default function AuthModal({ isOpen, onClose, initialMode = 'login', message = null, onSuccess = null }) {
  const [mode, setMode]     = useState(initialMode);
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login, register }   = useAuth();
  const navigate = useNavigate();
  const { register: rf, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => { setMode(initialMode); reset(); }, [initialMode, isOpen]);

  useEffect(() => {
    if (isOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!isOpen) return null;

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      if (mode === 'login') {
        const res = await login(data.email, data.password);
        toast.success(`Welcome back, ${res.user.firstName} ✨`);
        onClose();
        if (onSuccess) onSuccess(res.user);
        else {
          const { role } = res.user;
          navigate(role === 'admin' ? '/admin' : role === 'staff' ? '/staff' : '/dashboard');
        }
      } else {
        const res = await register({ firstName: data.firstName, lastName: data.lastName, email: data.email, password: data.password, phone: data.phone });
        toast.success(`Welcome to GlowHaven, ${res.user.firstName} ✨`);
        onClose();
        if (onSuccess) onSuccess(res.user);
        else navigate('/dashboard');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" onClick={e => { if(e.target===e.currentTarget) onClose(); }}>
      {/* Backdrop */}
      <div className="absolute inset-0 bg-text-dark/40 backdrop-blur-sm animate-fade-in"/>

      {/* Modal */}
      <div className="relative w-full max-w-md glass-panel p-8 animate-scale-in z-10">
        {/* Close */}
        <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 rounded-full bg-cream-dark flex items-center justify-center text-text-soft hover:text-sage transition-colors">
          <X size={16}/>
        </button>

        {/* Logo */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-sage-mist mb-3">
            <Sparkles size={20} className="text-sage"/>
          </div>
          <h2 className="font-display text-2xl font-semibold text-text-dark">
            {mode === 'login' ? 'Welcome Back' : 'Join GlowHaven'}
          </h2>
          <p className="font-sans text-sm text-text-soft mt-1">
            {mode === 'login' ? 'Sign in to your sanctuary' : 'Begin your beauty journey'}
          </p>
        </div>

        {message && (
          <div className="mb-4 px-4 py-2.5 rounded-xl bg-sage-mist/40 border border-sage/20 text-center">
            <p className="font-sans text-xs text-sage font-medium">{message}</p>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {mode === 'register' && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <input {...rf('firstName', { required: 'Required' })} placeholder="First Name" className="input-luxury"/>
                {errors.firstName && <p className="text-rose text-xs mt-1">{errors.firstName.message}</p>}
              </div>
              <div>
                <input {...rf('lastName', { required: 'Required' })} placeholder="Last Name" className="input-luxury"/>
                {errors.lastName && <p className="text-rose text-xs mt-1">{errors.lastName.message}</p>}
              </div>
            </div>
          )}

          <div>
            <input {...rf('email', { required: 'Email is required', pattern: { value: /\S+@\S+\.\S+/, message: 'Valid email required' } })}
              type="email" placeholder="Email address" className="input-luxury"/>
            {errors.email && <p className="text-rose text-xs mt-1">{errors.email.message}</p>}
          </div>

          {mode === 'register' && (
            <div>
              <input {...rf('phone')} type="tel" placeholder="Phone number (optional)" className="input-luxury"/>
            </div>
          )}

          <div className="relative">
            <input {...rf('password', { required: 'Password required', minLength: { value: 6, message: 'Min 6 characters' } })}
              type={showPw ? 'text' : 'password'} placeholder="Password" className="input-luxury"
              style={{ paddingRight: 48 }}/>
            <button type="button" onClick={() => setShowPw(!showPw)}
              style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'transparent', border: 'none', cursor: 'pointer', zIndex: 1, display: 'flex', alignItems: 'center', color: '#7A6E68' }}
              onMouseEnter={e => e.currentTarget.style.color = '#31483A'}
              onMouseLeave={e => e.currentTarget.style.color = '#7A6E68'}>
              {showPw ? <EyeOff size={15}/> : <Eye size={15}/>}
            </button>
            {errors.password && <p className="text-rose text-xs mt-1">{errors.password.message}</p>}
          </div>

          <button type="submit" disabled={loading}
            className="w-full btn-sage justify-center py-3 text-sm disabled:opacity-60">
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>
                Please wait…
              </span>
            ) : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div className="mt-5 text-center">
          <p className="font-sans text-sm text-text-soft">
            {mode === 'login' ? "Don't have an account? " : 'Already a member? '}
            <button onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); reset(); }}
              className="text-rose hover:text-rose-light font-medium transition-colors">
              {mode === 'login' ? 'Join us' : 'Sign in'}
            </button>
          </p>
        </div>

        {/* Decorative */}
        <div className="absolute -bottom-2 -right-2 w-16 h-16 rounded-full bg-rose-petal blur-2xl opacity-60 pointer-events-none"/>
        <div className="absolute -top-2 -left-2 w-12 h-12 rounded-full bg-sage-mist blur-2xl opacity-60 pointer-events-none"/>
      </div>
    </div>
  );
}
