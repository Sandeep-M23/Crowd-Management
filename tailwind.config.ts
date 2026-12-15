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
          DEFAULT: '#009490',
          dark: '#0b5d5a',
          soft: '#cef2f1',
        },
        // Lighter teal used for the active language switch
        accent: '#47b2b0',
        surface: '#f7f8fa',
        ink: '#1d1d1b',
        muted: '#6b7280',
        line: '#e8e8e8',
        live: '#b42018',
        severity: {
          high: '#b42018',
          medium: '#ff9900',
          low: '#00ab7b',
        },
        trend: {
          up: '#2dc487',
          down: '#b42018',
        },
      },
    },
  },
  plugins: [animate],
};

export default config;
