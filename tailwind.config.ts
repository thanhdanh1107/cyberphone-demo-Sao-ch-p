import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        cyber: {
          bg: '#050b18',
          panel: '#0b1629',
          card: '#101d33',
          blue: '#0ea5ff',
          glow: '#2f81ff',
          red: '#ff3b5c',
          gold: '#ffd166'
        }
      },
      boxShadow: {
        neon: '0 0 24px rgba(14, 165, 255, 0.45)',
        card: '0 16px 40px rgba(0, 0, 0, 0.35)'
      },
      backgroundImage: {
        hero: 'radial-gradient(circle at 55% 20%, rgba(25, 118, 255, 0.35), transparent 35%), linear-gradient(120deg, #061225 0%, #0b1930 45%, #020611 100%)'
      }
    },
  },
  plugins: [],
};
export default config;
