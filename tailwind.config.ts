import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./utils/**/*.{js,ts}",
    "./lib/**/*.{js,ts}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        // AntStreet Brand Palette - 블루/오렌지 테마
        'deep-black': '#050505',
        'ant-red': {
          DEFAULT: '#3b50b5',
          50: '#eef1fb',
          100: '#dce3f7',
          200: '#b9c7ef',
          300: '#96abe7',
          400: '#738fdf',
          500: '#5a6fc7',
          600: '#3b50b5',
          700: '#2d3e8f',
          800: '#1f2c69',
          900: '#111a43',
          950: '#090d21',
        },
        'neon-orange': {
          DEFAULT: '#F97316',
          50: '#FFF7ED',
          100: '#FFEDD5',
          200: '#FED7AA',
          300: '#FDBA74',
          400: '#FB923C',
          500: '#F97316',
          600: '#EA580C',
          700: '#C2410C',
          800: '#9A3412',
          900: '#7C2D12',
        },
        'neon-green': {
          DEFAULT: '#00FF99',
          400: '#34D399',
          500: '#10B981',
          600: '#059669',
        },
        // 테마 색상 (CSS variable 참조)
        'pixel': {
          bg: 'var(--theme-bg)',
          card: 'var(--theme-bg-card)',
          border: 'var(--theme-border)',
          'border-muted': 'var(--theme-border-muted)',
          accent: 'var(--theme-accent)',
          'accent-dark': 'var(--theme-accent-dark)',
          gold: '#F97316',
        },
      },
      fontFamily: {
        heading: ['NumFont', 'var(--font-inter)', 'Inter', 'var(--font-noto)', 'Noto Sans KR', 'sans-serif'],
        body: ['NumFont', 'var(--font-noto)', 'Noto Sans KR', 'var(--font-inter)', 'Inter', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
        pixel: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      },
      boxShadow: {
        // 하드 그림자 (블러 0, 입체감)
        'pixel': '3px 3px 0px rgba(59, 80, 181, 0.15)',
        'pixel-sm': '2px 2px 0px rgba(59, 80, 181, 0.12)',
        'pixel-lg': '5px 5px 0px rgba(59, 80, 181, 0.18)',
        'pixel-hover': '0 4px 16px rgba(59, 80, 181, 0.2), 2px 2px 0px rgba(59, 80, 181, 0.12)',
        // 글로우 + 하드 그림자
        'neon-red': '0 0 10px rgba(220, 38, 38, 0.4), 3px 3px 0px rgba(59, 80, 181, 0.15)',
        'neon-orange': '0 0 10px rgba(249, 115, 22, 0.4), 3px 3px 0px rgba(59, 80, 181, 0.15)',
        'glass': '4px 4px 0px rgba(59, 80, 181, 0.12)',
      },
      borderRadius: {
        'none': '0px',
        'sm': '4px',
        DEFAULT: '8px',
        'md': '8px',
        'lg': '12px',
        'xl': '16px',
        '2xl': '20px',
        '3xl': '24px',
        'full': '9999px',
      },
      fontSize: {
        'xs': ['0.75rem', { lineHeight: '1rem' }],
        'sm': ['0.875rem', { lineHeight: '1.25rem' }],
        'base': ['1rem', { lineHeight: '1.5rem' }],
        'lg': ['1.125rem', { lineHeight: '1.75rem' }],
        'xl': ['1.25rem', { lineHeight: '1.75rem' }],
      },
      screens: {
        'xs': '475px',
        '2xl': '1536px',
      },
    },
  },
  plugins: [],
};
export default config;
