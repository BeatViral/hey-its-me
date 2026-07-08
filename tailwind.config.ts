import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Deep navy text + trustworthy base
        ink: {
          DEFAULT: '#0B1533',
          soft: '#233056',
          muted: '#5B678A',
        },
        canvas: {
          DEFAULT: '#F6F7FC',
          card: '#FFFFFF',
          sunken: '#EEF1FA',
        },
        // Warm amber accent
        amber: {
          DEFAULT: '#F5A524',
          soft: '#FFE2B8',
          deep: '#B9740A',
        },
        // Soft green safety/status accent
        safe: {
          DEFAULT: '#2FBF71',
          soft: '#C9F3DD',
          deep: '#12784A',
        },
        // Futuristic freedom accents (used sparingly for glow/gradients)
        aurora: {
          indigo: '#5B5BF0',
          violet: '#8B5CF6',
          cyan: '#22D3EE',
        },
        alert: {
          DEFAULT: '#EF4B6B',
          soft: '#FCD5DE',
        },
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 12px 40px -12px rgba(11, 21, 51, 0.14)',
        glow: '0 0 60px -12px rgba(91, 91, 240, 0.45)',
        lift: '0 20px 60px -20px rgba(11, 21, 51, 0.28)',
      },
      borderRadius: {
        '4xl': '2rem',
      },
      backgroundImage: {
        'aurora-mesh':
          'radial-gradient(60% 60% at 15% 10%, rgba(91,91,240,0.20) 0%, rgba(91,91,240,0) 60%), radial-gradient(50% 50% at 85% 15%, rgba(34,211,238,0.18) 0%, rgba(34,211,238,0) 60%), radial-gradient(60% 60% at 80% 90%, rgba(245,165,36,0.16) 0%, rgba(245,165,36,0) 55%)',
        'freedom-gradient':
          'linear-gradient(120deg, #5B5BF0 0%, #8B5CF6 45%, #F5A524 100%)',
      },
      keyframes: {
        floaty: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        pulseGlow: {
          '0%, 100%': { opacity: '0.55' },
          '50%': { opacity: '1' },
        },
      },
      animation: {
        floaty: 'floaty 6s ease-in-out infinite',
        pulseGlow: 'pulseGlow 3s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

export default config;
