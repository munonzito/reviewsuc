import type { Config } from 'tailwindcss'

export default <Config>{
  content: [
    "./app/components/**/*.{js,vue,ts}",
    "./app/layouts/**/*.vue",
    "./app/pages/**/*.vue",
    "./app/plugins/**/*.{js,ts}",
    "./app/app.vue",
    "./app/error.vue"
  ],
  theme: {
    extend: {
      colors: {
        // UC Brand Colors
        'uc-blue': '#0D47A1',
        'uc-yellow': '#FFD700',
        'uc-light-blue': '#1565C0',
        
        // Gradient colors inspired by preuai.com
        'gradient-start': '#0D47A1',
        'gradient-end': '#1565C0',
        
        // Additional colors
        'primary-blue': '#0D47A1',
        'secondary-blue': '#1565C0',
        'success-green': '#4CAF50',
        'warning-yellow': '#FFC107',
        'error-red': '#F44336',
      }
    },
  },
  plugins: [],
}
