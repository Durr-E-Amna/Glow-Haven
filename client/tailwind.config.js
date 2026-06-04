/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html','./src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        cream:    { DEFAULT:'#FBF7F1', dark:'#F5EFE7', deep:'#EDD5B8' },
        sage:     { DEFAULT:'#31483A', light:'#5A7A63', pale:'#8FAF8F', mist:'#E8EFE4' },
        rose:     { DEFAULT:'#D76F6F', light:'#E8A0A0', blush:'#EDD5C8', petal:'#F5E8E0' },
        gold:     { DEFAULT:'#C8A96A', light:'#EDD9A3', pale:'#FDF4E3' },
        text:     { dark:'#2E2925', mid:'#5A5A4A', soft:'#7A6E68', light:'#A09485' },
      },
      fontFamily: {
        display: ['"Playfair Display"','Georgia','serif'],
        body:    ['"Cormorant Garamond"','Georgia','serif'],
        sans:    ['"DM Sans"','sans-serif'],
      },
      animation: {
        'fade-up':     'fadeUp 0.7s ease forwards',
        'fade-in':     'fadeIn 0.5s ease forwards',
        'float':       'float 4s ease-in-out infinite',
        'shimmer':     'shimmer 2s linear infinite',
        'slide-down':  'slideDown 0.3s ease forwards',
        'scale-in':    'scaleIn 0.4s ease forwards',
        'spin-slow':   'spin 8s linear infinite',
      },
      keyframes: {
        fadeUp:    { from:{ opacity:0, transform:'translateY(24px)' }, to:{ opacity:1, transform:'translateY(0)' } },
        fadeIn:    { from:{ opacity:0 }, to:{ opacity:1 } },
        float:     { '0%,100%':{ transform:'translateY(0)' }, '50%':{ transform:'translateY(-10px)' } },
        shimmer:   { '0%':{ backgroundPosition:'-200% 0' }, '100%':{ backgroundPosition:'200% 0' } },
        slideDown: { from:{ opacity:0, transform:'translateY(-8px)' }, to:{ opacity:1, transform:'translateY(0)' } },
        scaleIn:   { from:{ opacity:0, transform:'scale(0.95)' }, to:{ opacity:1, transform:'scale(1)' } },
      },
      boxShadow: {
        'luxury':    '0 8px 40px rgba(60,45,30,0.12)',
        'luxury-lg': '0 20px 60px rgba(60,45,30,0.18)',
        'glow':      '0 0 30px rgba(196,132,90,0.25)',
        'card':      '0 4px 20px rgba(60,45,30,0.08)',
      },
      backdropBlur: { xs:'2px' },
    },
  },
  plugins: [],
};
