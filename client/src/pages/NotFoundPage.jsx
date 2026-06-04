import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-cream flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-20 left-10 text-7xl opacity-10 animate-float">🌿</div>
      <div className="absolute bottom-20 right-10 text-6xl opacity-10 animate-float" style={{animationDelay:'1s'}}>🌸</div>
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-rose-petal mb-6">
          <Sparkles size={32} className="text-rose"/>
        </div>
        <h1 className="font-display text-7xl font-bold text-sage mb-4">404</h1>
        <h2 className="font-display text-2xl font-semibold text-text-dark mb-3">Page Not Found</h2>
        <p className="font-sans text-sm text-text-soft mb-8 max-w-sm mx-auto">
          The page you're looking for seems to have wandered off. Let us guide you back to your sanctuary.
        </p>
        <Link to="/" className="btn-sage">
          Back to Home <ArrowRight size={14}/>
        </Link>
      </div>
    </div>
  );
}
