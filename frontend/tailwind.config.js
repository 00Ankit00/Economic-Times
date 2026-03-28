/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    fontFamily: {
      sans: ['Manrope', 'system-ui', 'sans-serif'],
      mono: ['"JetBrains Mono"', 'monospace'],
    },
    extend: {
      colors: {
        appShell: '#090A0F',
        sideBg: '#090A0F',
        mainBg: '#090A0F',
        cardSurface: '#171c2b',
        cardHover: '#1d2235',
        inputBg: '#1a1f2e',
        
        primaryGreen: '#39FF14',
        greenHover: '#32e612',
        greenDim: '#1c660a',
        greenGlow: '#6ee87a',
        greenMuted: '#22402a',
        
        textPrimary: '#f0f2f8',
        textSecondary: '#8b90a7',
        textTertiary: '#4a4f66',
        textDisabled: '#2e3348',
        
        dividerLine: '#1e2438',
        inputBorder: '#252b3d',

        status: {
          successBg: '#1a3320', successText: '#39d353', successTextGlow: '#6ee87a',
          warningBg: '#2d2000', warningText: '#f0a500',
          errorBg: '#2d1414', errorText: '#e85454',
          fallbackBg: '#2a2200', fallbackText: '#f0c040',
          pendingBg: '#1a1f2c', pendingText: '#4a4f66',
        },

        agent: {
          orchBg: '#1e1a35', orchText: '#7c6ee8',
          retBg: '#122828', retText: '#39d3c0',
          decBg: '#0f1e2e', decText: '#3990d3',
          actBg: '#2a1e00', actText: '#d39039',
          verBg: '#2a1212', verText: '#d35039',
        }
      },
      borderRadius: {
        card: '12px',
        input: '8px',
        badge: '6px',
        base: '8px'
      },
      boxShadow: {
        'card': 'none',
        'modal': '0 24px 64px rgba(0,0,0,0.6)',
        'dropdown': '0 8px 32px rgba(0,0,0,0.4)'
      }
    },
  },
  plugins: [],
}
