/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      colors: {
        canvas: "var(--bg-canvas)",
        surface: "var(--bg-surface)",
        subtle: "var(--bg-subtle)",
        raised: "var(--bg-raised)",
        line: "var(--border-line)",
        "line-strong": "var(--border-line-strong)",
        ink: "var(--text-ink)",
        "ink-muted": "var(--text-ink-muted)",
        "ink-faint": "var(--text-ink-faint)",
        copper: {
          DEFAULT: "var(--accent-copper)",
          hover: "var(--accent-copper-hover)",
          soft: "var(--accent-copper-soft)",
          text: "var(--accent-copper-text)",
          line: "var(--accent-copper-line)",
        },
        teal: {
          DEFAULT: "var(--accent-teal)",
          soft: "var(--accent-teal-soft)",
          text: "var(--accent-teal-text)",
          line: "var(--accent-teal-line)",
        },
        pine: {
          DEFAULT: "var(--status-pine)",
          soft: "var(--status-pine-soft)",
          text: "var(--status-pine-text)",
          line: "var(--status-pine-line)",
        },
        ochre: {
          DEFAULT: "var(--status-ochre)",
          soft: "var(--status-ochre-soft)",
          text: "var(--status-ochre-text)",
          line: "var(--status-ochre-line)",
        },
        crimson: {
          DEFAULT: "var(--status-crimson)",
          soft: "var(--status-crimson-soft)",
          text: "var(--status-crimson-text)",
          line: "var(--status-crimson-line)",
        },
      }
    },
  },
  plugins: [],
}
