import { createContext, useContext, useState } from 'react';
import toast from 'react-hot-toast';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState([]);

  const addToCart = (product, qty = 1) => {
    setItems(prev => {
      const exists = prev.find(i => i.product._id === product._id);
      if (exists) {
        toast.success(`Updated quantity for ${product.name}`);
        return prev.map(i => i.product._id === product._id ? { ...i, quantity: i.quantity + qty } : i);
      }
      toast.success(`${product.name} added to bag ✨`);
      return [...prev, { product, quantity: qty }];
    });
  };

  const removeFromCart = (productId) => setItems(prev => prev.filter(i => i.product._id !== productId));

  const updateQty = (productId, qty) => {
    if (qty < 1) return removeFromCart(productId);
    setItems(prev => prev.map(i => i.product._id === productId ? { ...i, quantity: qty } : i));
  };

  const clearCart = () => setItems([]);

  const subtotal = items.reduce((s, i) => s + i.product.price * i.quantity, 0);
  const count    = items.reduce((s, i) => s + i.quantity, 0);
  const shipping = subtotal >= 5000 ? 0 : 200;
  const total    = subtotal + shipping;

  return (
    <CartContext.Provider value={{ items, addToCart, removeFromCart, updateQty, clearCart, subtotal, shipping, total, count }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};
