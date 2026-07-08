import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#1d4ed8',
          foreground: '#ffffff',
          muted: '#dbeafe',
        },
        surface: {
          DEFAULT: 'var(--theme-surface)',
          muted: 'var(--theme-bg)',
          border: 'var(--theme-border)',
          elevated: 'var(--theme-elevated)',
        },
        theme: {
          text: 'var(--theme-text)',
          'text-secondary': 'var(--theme-text-secondary)',
          'text-muted': 'var(--theme-text-muted)',
          bg: 'var(--theme-bg)',
          surface: 'var(--theme-surface)',
          elevated: 'var(--theme-elevated)',
          border: 'var(--theme-border)',
        },
        health: {
          green: '#15803d',
          yellow: '#ca8a04',
          red: '#dc2626',
        },
      },
      maxWidth: {
        content: '1440px',
      },
      borderRadius: {
        xl: '0.75rem',
        '2xl': '1rem',
      },
      boxShadow: {
        card: '0 1px 2px 0 rgb(15 23 42 / 0.05), 0 6px 14px -12px rgb(15 23 42 / 0.28)',
        'card-hover': '0 4px 8px -4px rgb(15 23 42 / 0.10), 0 10px 20px -18px rgb(15 23 42 / 0.28)',
        elevated: '0 10px 15px -3px rgb(15 23 42 / 0.08), 0 4px 6px -4px rgb(15 23 42 / 0.06)',
        'dark-card': '0 1px 2px 0 rgb(0 0 0 / 0.18), 0 8px 16px -16px rgb(0 0 0 / 0.70)',
      },
      transitionDuration: {
        DEFAULT: '200ms',
      },
      keyframes: {
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'slide-up': {
          from: { opacity: '0', transform: 'translateY(8px) scale(0.98)' },
          to: { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 200ms ease-out',
        'slide-up': 'slide-up 220ms ease-out',
      },
      fontSize: {
        body: ['15px', { lineHeight: '1.5' }],
        secondary: ['14px', { lineHeight: '1.5' }],
        caption: ['13px', { lineHeight: '1.4' }],
      },
    },
  },
  plugins: [],
};

export default config;
