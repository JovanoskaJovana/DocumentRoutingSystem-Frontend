export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'system-ui', 'sans-serif'],
      },
      colors: {
        // legacy brand colors, still used by the admin screens
        cream: '#FEF3E2',
        gold: '#E4742B',
        'gold-dark': '#D86820',
        'gold-light': '#F08A3F',
        'gold-muted': '#C87A47',
        // redesign
        canvas: '#F5F5FA',
        sidebar: '#FFFFFF',
        ink: '#15192B',
        soft: '#565C70',
        line: '#DFE2E8',
        tint: '#ECECFB',
        desk: '#E9EBEF',
        peach: '#FBEBDD',
        'peach-ink': '#8F4A0B',
      },
      boxShadow: {
        card: '0 1px 2px rgba(15,23,42,.05)',
        raised: '0 1px 3px rgba(15,23,42,.05), 0 4px 14px rgba(15,23,42,.06)',
        pop: '0 24px 56px rgba(15,23,42,.2), 0 4px 12px rgba(15,23,42,.08)',
        primary: '0 1px 2px rgba(79,70,229,.3), inset 0 1px 0 rgba(255,255,255,.15)',
      },
      keyframes: {
        'fade-in': { from: { opacity: 0 }, to: { opacity: 1 } },
        'pop-in': { from: { opacity: 0, transform: 'translateY(8px) scale(.98)' }, to: { opacity: 1, transform: 'none' } },
        'menu-in': { from: { opacity: 0, transform: 'translateY(-4px) scale(.98)' }, to: { opacity: 1, transform: 'none' } },
      },
      animation: {
        'fade-in': 'fade-in .15s ease-out',
        'pop-in': 'pop-in .2s cubic-bezier(.2,.8,.2,1)',
        'menu-in': 'menu-in .14s cubic-bezier(.2,.8,.2,1)',
      },
    },
  },
  plugins: [
    // Low windows, for example a laptop: `low:` is a normal laptop, `very-low:` is a small one or a zoomed page.
    ({ addVariant }) => {
      addVariant('low', '@media (max-height: 850px)');
      addVariant('very-low', '@media (max-height: 639px)');
    },
  ],
};
