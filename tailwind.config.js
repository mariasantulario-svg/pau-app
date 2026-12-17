/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          '-apple-system',
          'BlinkMacSystemFont',
          '"SF Pro Display"',
          '"SF Pro Text"',
          'Inter',
          '"Segoe UI"',
          'Roboto',
          'Helvetica',
          'Arial',
          'sans-serif',
        ],
      },
      colors: {
        // Apple-ish neutrals
        ink: {
          DEFAULT: '#1D1D1F',
          soft: '#3A3A3C',
          mute: '#6E6E73',
          faint: '#8E8E93',
        },
        surface: {
          DEFAULT: '#FFFFFF',
          1: '#F9FAFB',
          2: '#F5F5F7',
        },
        line: {
          DEFAULT: '#E5E5EA',
          soft: '#EFEFF4',
        },
        // Semantic tones (muted)
        good: '#34C759',
        warn: '#FF9500',
        bad: '#FF3B30',
        info: '#007AFF',
      },
      borderRadius: {
        xl: '0.75rem',
        '2xl': '1rem',
      },
      boxShadow: {
        card: '0 1px 2px rgba(0,0,0,0.04), 0 1px 6px rgba(0,0,0,0.04)',
        lift: '0 4px 12px rgba(0,0,0,0.06), 0 2px 4px rgba(0,0,0,0.04)',
      },
      letterSpacing: {
        tight: '-0.02em',
      },
    },
  },
  plugins: [],
};
