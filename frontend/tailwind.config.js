/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./public/index.html"
  ],
  // 使用 important 提高 Tailwind 优先级（与 Ant Design 配合）
  important: true,
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#e6f7ff',
          100: '#bae7ff',
          200: '#91d5ff',
          300: '#69c0ff',
          400: '#40a9ff',
          500: '#1890ff', // Ant Design 主色
          600: '#096dd9',
          700: '#0050b3',
          800: '#003a8c',
          900: '#002766',
        },
        success: {
          500: '#52c41a',
        },
        warning: {
          500: '#faad14',
        },
        error: {
          500: '#ff4d4f',
        },
        text: {
          primary: 'rgba(0, 0, 0, 0.88)',
          secondary: 'rgba(0, 0, 0, 0.65)',
          disabled: 'rgba(0, 0, 0, 0.25)',
        },
      },
      spacing: {
        'header': '64px',
        'sidebar': '256px',
        'sidebar-collapsed': '80px',
      },
      zIndex: {
        'dropdown': '1050',
        'modal': '1000',
        'popover': '1030',
        'tooltip': '1060',
        'notification': '1010',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'slide-in': 'slideIn 0.2s ease-out',
        'fade-in': 'fadeIn 0.3s ease-in',
      },
      keyframes: {
        slideIn: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
  // 禁用 preflight 以避免与 Ant Design 样式重置冲突
  corePlugins: {
    preflight: false,
  },
}
