import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Minus, Plus, ShoppingBag, ArrowRight, Truck } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { getProductImage } from '../config/pricing';
import AuthModal from '../components/common/AuthModal';
import toast from 'react-hot-toast';

export default function CartPage() {
  const { items, removeFromCart, updateQty, subtotal, shipping, total, count } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [authOpen, setAuthOpen] = useState(false);

  if (items.length === 0) return (
    <div className="min-h-screen bg-cream flex items-center justify-center">
      <div className="text-center">
        <div className="w-20 h-20 rounded-full bg-cream-dark flex items-center justify-center mx-auto mb-4">
          <ShoppingBag size={32} className="text-rose/40"/>
        </div>
        <h2 className="font-display text-2xl font-semibold text-text-dark mb-2">Your bag is empty</h2>
        <p className="font-sans text-sm text-text-soft mb-6">Discover our premium beauty collection</p>
        <Link to="/shop" className="btn-sage">Browse Shop <ArrowRight size={14}/></Link>
      </div>
    </div>
  );

  return (
    <>
      <div className="min-h-screen bg-cream pt-8 pb-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <h1 className="font-display text-3xl font-semibold text-text-dark">Your Cart ({count})</h1>
            <Link to="/shop" className="font-sans text-sm text-text-soft hover:text-sage flex items-center gap-1 transition-colors">
              ← Continue Shopping
            </Link>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              {items.map(({ product, quantity }) => (
                <div key={product._id} className="glass-panel p-5 flex gap-4">
                  <img src={product.image || getProductImage(product.name)}
                    alt={product.name} className="w-20 h-20 rounded-xl object-cover shrink-0"/>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-sans text-sm font-medium text-text-dark">{product.name}</p>
                        <p className="font-sans text-xs text-text-soft capitalize mt-0.5">{product.category?.replace('_',' ')}</p>
                      </div>
                      <button onClick={() => removeFromCart(product._id)} className="text-rose/50 hover:text-rose transition-colors shrink-0">
                        <Trash2 size={15}/>
                      </button>
                    </div>
                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center gap-2 border border-rose-blush rounded-xl overflow-hidden">
                        <button onClick={() => updateQty(product._id, quantity-1)} className="px-3 py-1.5 text-text-soft hover:text-sage hover:bg-sage-mist/30 transition-colors">
                          <Minus size={12}/>
                        </button>
                        <span className="font-sans text-sm font-medium text-text-dark w-6 text-center">{quantity}</span>
                        <button onClick={() => updateQty(product._id, quantity+1)} className="px-3 py-1.5 text-text-soft hover:text-sage hover:bg-sage-mist/30 transition-colors">
                          <Plus size={12}/>
                        </button>
                      </div>
                      <p className="font-display text-base font-semibold text-sage">PKR {(product.price * quantity).toLocaleString()}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="glass-panel p-6 h-fit sticky top-24">
              <h3 className="font-display text-lg font-semibold text-text-dark mb-5">Order Summary</h3>
              <div className="space-y-3 text-sm font-sans mb-5">
                <div className="flex justify-between">
                  <span className="text-text-soft">Subtotal</span>
                  <span className="text-text-dark">PKR {subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-soft">Shipping</span>
                  <span className={shipping === 0 ? 'text-sage font-medium' : 'text-text-dark'}>
                    {shipping === 0 ? 'FREE' : `PKR ${shipping.toLocaleString()}`}
                  </span>
                </div>
                <div className="border-t border-rose-blush/30 pt-3 flex justify-between items-center">
                  <span className="font-medium text-text-dark">Total</span>
                  <span className="font-display text-xl font-bold text-rose">PKR {total.toLocaleString()}</span>
                </div>
              </div>
              {shipping > 0 && (
                <div className="mb-4 p-3 rounded-xl bg-cream-dark/60 border border-rose-blush/30">
                  <div className="flex items-center gap-2 mb-1.5">
                    <Truck size={13} className="text-sage"/>
                    <p className="font-sans text-xs text-text-soft">PKR {(5000-subtotal).toLocaleString()} away from free shipping</p>
                  </div>
                  <div className="w-full h-1.5 bg-cream-dark rounded-full overflow-hidden">
                    <div className="h-full bg-sage rounded-full transition-all" style={{ width:`${Math.min(100,(subtotal/5000)*100)}%`}}/>
                  </div>
                </div>
              )}
              <button
                onClick={() => {
                  if (!user) { setAuthOpen(true); return; }
                  if (user.role === 'admin' || user.role === 'staff') {
                    toast.error(`${user.role === 'admin' ? 'Admin' : 'Staff'} accounts cannot place orders.`);
                    return;
                  }
                  navigate('/checkout', { state: { type: 'shop' } });
                }}
                className="w-full btn-rose justify-center py-3.5 text-sm"
              >
                Proceed to Checkout <ArrowRight size={14}/>
              </button>
            </div>
          </div>
        </div>
      </div>

      <AuthModal
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        onSuccess={(u) => {
          if (u.role === 'customer') navigate('/checkout', { state: { type: 'shop' } });
          else if (u.role === 'admin') navigate('/admin');
          else if (u.role === 'staff') navigate('/staff');
        }}
        message="Sign in to complete your purchase"
      />
    </>
  );
}
