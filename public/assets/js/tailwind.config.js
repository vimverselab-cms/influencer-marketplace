/* Tailwind CDN tokens. Colours map to the CSS variables in assets/css/style.css (light in :root, dark in html.dark). */
tailwind.config = {
  darkMode: 'class',
  theme: {
    container: {
      center: true,
      padding: { DEFAULT: '1rem', sm: '1.5rem', lg: '2rem' },
      screens: { sm: '640px', md: '768px', lg: '1024px', xl: '1280px', '2xl': '1320px' }
    },
    extend: {
      colors: {
        bg: 'var(--bg)', surface: 'var(--surface)', 'surface-2': 'var(--surface-2)', 'surface-3': 'var(--surface-3)',
        ink: 'var(--text)', soft: 'var(--text-soft)', muted: 'var(--muted)', line: 'var(--border)',
        primary: 'var(--primary)', 'on-primary': 'var(--on-primary)', pink: 'var(--pink-ink)', mint: 'var(--mint)',
        aub: 'var(--aub)', print: 'var(--print)', danger: 'var(--danger)'
      },
      fontFamily: {
        display: ['Unbounded', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif']
      },
      borderRadius: { card: '24px', print: '10px' },
      boxShadow: { soft: 'var(--shadow-md)', lift: 'var(--shadow-lg)', sticker: 'var(--shadow-sticker)' }
    }
  }
};
