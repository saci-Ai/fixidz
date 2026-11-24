// tailwind.config.js
// Tailwind settings: which files use Tailwind classes, the Inter font,
// and the FixiDZ colours from the design (used as e.g. bg-navy, text-muted, bg-brand).

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        navy: '#10233F', // sidebar
        brand: {
          DEFAULT: '#2563EB', // primary buttons, active link
          dark: '#1D4ED8', // hover, links
          light: '#DBEAFE',
          pale: '#EFF6FF',
        },
        page: '#F8FAFC', // page background
        ink: '#0F172A', // main text
        muted: '#64748B', // secondary text
        line: '#E2E8F0', // card borders
        field: '#CBD5E1', // input borders
        danger: '#B91C1C',
        // Status tag colours (bg + text)
        status: {
          receivedBg: '#DBEAFE',
          receivedText: '#1D4ED8',
          diagnosisBg: '#E0E7FF',
          diagnosisText: '#4338CA',
          waitingBg: '#FEF3C7',
          waitingText: '#92400E',
          progressBg: '#FFEDD5',
          progressText: '#C2410C',
          readyBg: '#DCFCE7',
          readyText: '#15803D',
          deliveredBg: '#E2E8F0',
          deliveredText: '#334155',
          cancelledBg: '#FEE2E2',
          cancelledText: '#B91C1C',
        },
      },
    },
  },
  plugins: [],
};
