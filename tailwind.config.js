/** Charte Cyris : les couleurs sémantiques suivent le thème (variables de src/styles/tokens.css). */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        marine: '#13253c',
        ambre: '#eaa440',
        craie: '#f3eee5',
        lin: '#eae2d4',
        encre: '#0b1626',
        surface: 'var(--surface)',
        'surface-alt': 'var(--surface-alt)',
        relief: 'var(--relief)',
        ink: 'var(--ink)',
        'ink-2': 'var(--ink-2)',
        'ink-muted': 'var(--ink-muted)',
        accent: 'var(--accent)',
        'accent-ink': 'var(--accent-ink)',
        'on-accent': 'var(--on-accent)',
        line: 'var(--line)',
        'line-strong': 'var(--line-strong)',
      },
      fontFamily: {
        serif: ['"EB Garamond"', 'Garamond', '"Times New Roman"', 'serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'Menlo', 'Consolas', 'monospace'],
      },
      borderRadius: { sm: '2px', md: '6px' },
      maxWidth: { site: '1120px' },
    },
  },
  plugins: [],
};
