/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // ─── Charte unifiée MACOF ────────────────────────────────────────
        // Nuit : fond principal unique du site (remplace les 10 fonds sombres)
        night: {
          DEFAULT: '#0b1220',
          surface: '#12151d',
          raised: '#182238',
        },
        // Or : accent premium unique (CTA, focus, badges, eyebrows sur sombre)
        gold: {
          DEFAULT: '#cda434',
          light: '#e0b83d',
          ink: '#1a1405',
          warm: '#C4A47C', // tan Mining — sous-marque chaude
        },
        // Brand : identité corporate (rouge = urgence/badges, bleu = institutionnel)
        brand: {
          red: '#b8142b',
          blue: '#0A4287',
        },
        // ─── Tokens hsl existants (migration progressive) ───────────────
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent2: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      fontFamily: {
        sans: ['Montserrat', 'sans-serif'],
        serif: ['"Cormorant Garamond"', 'serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      boxShadow: {
        card: '0 8px 30px -12px rgba(0,0,0,0.55)',
        gold: '0 8px 24px -8px rgba(205,164,52,0.55)',
        modal: '0 24px 60px -20px rgba(0,0,0,0.7)',
      },
      animation: {
        marquee: 'marquee 25s linear infinite',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        }
      },
    },
  },
  plugins: [],
}
