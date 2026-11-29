import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: 'var(--bg-canvas)',
        surface: {
          DEFAULT: 'var(--bg-surface)',
          elevated: 'var(--bg-elevated)',
          hover: 'var(--bg-hover)',
        },
        border: {
          subtle: 'var(--border-subtle)',
          strong: 'var(--border-strong)',
        },
        accent: {
          blue: 'var(--accent-blue)',
          blueHover: 'var(--accent-blue-hover)',
          cyan: 'var(--accent-cyan)',
        },
        txt: {
          primary: 'var(--text-primary)',
          secondary: 'var(--text-secondary)',
          muted: 'var(--text-muted)',
        },
        status: {
          verified: '#10B981',
          suspected: '#F59E0B',
          critical: '#EF4444',
          confirmed: '#3B82F6',
          unknown: '#94A3B8',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        panel: '0 4px 24px -4px rgba(2, 6, 23, 0.65)',
        accent: '0 0 0 1px rgba(0, 209, 255, 0.25), 0 8px 24px -6px rgba(37, 99, 235, 0.25)',
      },
    },
  },
  plugins: [],
};

export default config;
