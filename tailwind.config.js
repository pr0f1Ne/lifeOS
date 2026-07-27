/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Màu Hệ Thống
        primary: '#3182CE', // Royal Blue
        secondary: '#4C51BF', // Indigo
        
        // Background
        bg: {
          light: '#F7FAFC', // Slate Gray Rất nhạt
          card: '#FFFFFF', // White
          dark: '#1A202C', // Dark Charcoal
        },
        
        // Trạng thái Task
        status: {
          todo: '#718096', // Cool Gray
          progress: '#3182CE', // Ocean Blue
          review: '#D69E2E', // Warm Amber
          done: '#38A169', // Emerald Green
        },
        
        // Mức độ Ưu tiên (Text & Background)
        priority: {
          urgentText: '#C53030', urgentBg: '#FFF5F5',
          highText: '#DD6B20', highBg: '#FFFAF0',
          mediumText: '#D69E2E', mediumBg: '#FEFCBF',
          lowText: '#319795', lowBg: '#E6FFFA',
        }
      },
      fontFamily: {
        sans: ['Inter', 'Plus Jakarta Sans', 'Segoe UI', 'sans-serif'],
      },
      fontSize: {
        // Hierarchy Cấp bậc font
        'page-title': ['24px', { lineHeight: '32px', fontWeight: '700' }],
        'section-header': ['16px', { lineHeight: '24px', fontWeight: '600' }],
        'body-text': ['14px', { lineHeight: '20px', fontWeight: '400' }],
        'subtext': ['12px', { lineHeight: '16px', fontWeight: '500' }],
      }
    },
  },
  plugins: [],
}