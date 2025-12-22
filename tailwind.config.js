/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Space Grotesk"', 'Inter', 'system-ui', 'sans-serif'],
        sans: ['"Space Grotesk"', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        ink: {
          50: 'var(--ink-50)',
          100: 'var(--ink-100)',
          200: 'var(--ink-200)',
          300: 'var(--ink-300)',
          400: 'var(--ink-400)',
          500: 'var(--ink-500)',
          600: 'var(--ink-600)',
          700: 'var(--ink-700)',
          800: 'var(--ink-800)',
          900: 'var(--ink-900)'
        },
        surface: {
          50: 'var(--surface-50)',
          100: 'var(--surface-100)',
          200: 'var(--surface-200)',
          900: 'var(--surface-900)'
        },
        primary: {
          50: 'var(--primary-50)',
          100: 'var(--primary-100)',
          500: 'var(--primary-500)',
          600: 'var(--primary-600)',
          700: 'var(--primary-700)'
        },
        accent: {
          500: 'var(--accent-500)',
          600: 'var(--accent-600)'
        }
      },
      boxShadow: {
        soft: '0 10px 40px rgba(15, 23, 42, 0.12)',
        glass: '0 20px 60px rgba(15, 23, 42, 0.18)'
      },
      backgroundImage: {
        'galaxy': 'radial-gradient(circle at 20% 20%, rgba(59,130,246,0.15), transparent 25%), radial-gradient(circle at 80% 0%, rgba(147,51,234,0.18), transparent 28%), linear-gradient(135deg, #0f172a 0%, #111827 45%, #0b1021 100%)',
        'galaxy-light': 'radial-gradient(circle at 20% 20%, rgba(59,130,246,0.10), transparent 25%), radial-gradient(circle at 80% 0%, rgba(147,51,234,0.12), transparent 28%), linear-gradient(135deg, #f8fbff 0%, #eef2ff 45%, #e0e7ff 100%)'
      }
    },
  },
  plugins: [],
};
