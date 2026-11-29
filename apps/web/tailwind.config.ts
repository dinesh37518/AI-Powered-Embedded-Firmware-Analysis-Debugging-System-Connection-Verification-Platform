import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: 'rgb(var(--bg-canvas) / <alpha-value>)',
        surface: {
          DEFAULT: 'rgb(var(--bg-surface) / <alpha-value>)',
          elevated: 'rgb(var(--bg-elevated) / <alpha-value>)',
          hover: 'rgb(var(--bg-hover) / <alpha-value>)',
        },
        border: {
          subtle: 'rgb(var(--border-subtle) / <alpha-value>)',
          strong: 'rgb(var(--border-strong) / <alpha-value>)',
        },
        accent: {
          blue: 'rgb(var(--accent-blue) / <alpha-value>)',
          blueHover: 'rgb(var(--accent-blue-hover) / <alpha-value>)',
          cyan: 'rgb(var(--accent-cyan) / <alpha-value>)',
        },
        txt: {
          primary: 'rgb(var(--text-primary) / <alpha-value>)',
          secondary: 'rgb(var(--text-secondary) / <alpha-value>)',
          muted: 'rgb(var(--text-muted) / <alpha-value>)',
        },
        status: {
          verified: '#10B981',
          suspected: '#F59E0B',
          critical: '#EF4444',
          confirmed: '#1769E0',
          unknown: '#8FA8C5',
        },
      },
      opacity: {
        '8': '0.08',
        '12': '0.12',
        '16': '0.16',
        '22': '0.22',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        panel: 'inset 0 1px 0 0 rgba(242, 247, 255, 0.04), 0 10px 30px -10px rgba(2, 6, 18, 0.72)',
        elevated: 'inset 0 1px 0 0 rgba(242, 247, 255, 0.06), 0 14px 36px -12px rgba(2, 6, 18, 0.8)',
        accent: '0 0 0 1px rgba(0, 213, 255, 0.28), 0 8px 24px -6px rgba(23, 105, 224, 0.35)',
        cta: 'inset 0 1px 0 0 rgba(255, 255, 255, 0.2), 0 6px 18px -4px rgba(23, 105, 224, 0.45)',
      },
    },
  },
  plugins: [],
};

export default config;
