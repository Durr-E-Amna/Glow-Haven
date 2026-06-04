import { useState } from 'react';
import { Sparkles, X } from 'lucide-react';

const messages = [
  'Because every woman deserves to feel beautiful, inside and out.',
  'Free shipping on all orders above PKR 5,000 ✨',
  'New: GlowHaven Brightening Serum — now available in our shop',
  'Book your bridal package 3 months in advance and save 10%',
];

export default function AnnouncementBar() {
  const [visible, setVisible] = useState(true);
  const [idx, setIdx]         = useState(0);
  if (!visible) return null;
  return (
    <div className="bg-sage text-white text-xs font-sans py-2 px-4 grid grid-cols-3 items-center relative overflow-hidden">
      {/* shimmer */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent translate-x-[-100%] animate-[shimmer_3s_linear_infinite]" style={{backgroundSize:'200% 100%'}}/>
      {/* left spacer */}
      <div/>
      {/* center text */}
      <div className="flex items-center gap-2 justify-center">
        <Sparkles size={12} className="text-gold-light shrink-0"/>
        <span className="tracking-wide animate-fade-in">{messages[idx]}</span>
        <Sparkles size={12} className="text-gold-light shrink-0"/>
      </div>
      {/* right: close button */}
      <div className="flex items-center justify-end gap-4">
        <span className="hidden sm:block text-white/70">Women Only · Luxury Spa & Salon</span>
        <button onClick={() => setVisible(false)} className="text-white/60 hover:text-white transition-colors">
          <X size={14}/>
        </button>
      </div>
    </div>
  );
}
