import type { Config } from 'tailwindcss';
import animate from 'tailwindcss-animate';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './context/**/*.{ts,tsx}',
    './hooks/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-plex)', 'system-ui', 'sans-serif'],
      },
      colors: {
        primary: {
          DEFAULT: '#009688',
          dark: '#0b5d5a',
          soft: '#cff1ef',
        },
        surface: '#f7f8f9',
        ink: '#1f2933',
        muted: '#6b7280',
        line: '#e5e7eb',
        live: '#b71c1c',
        severity: {
          high: '#b71c1c',
          medium: '#ff9800',
          low: '#00a67e',
        },
        chart: {
          male: '#7fb5ae',
          female: '#b5e0dc',
        },
      },
    },
  },
  plugins: [animate],
};

export default config;
