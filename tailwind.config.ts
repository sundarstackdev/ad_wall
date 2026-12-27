import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "var(--font-inter)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      colors: {
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        card: "hsl(var(--card))",
        muted: "hsl(var(--muted))",
        "muted-foreground": "hsl(var(--muted-foreground))",
        border: "hsl(var(--border))",
        primary: "hsl(var(--primary))",
        "primary-foreground": "hsl(var(--primary-foreground))",
        accent: "hsl(var(--accent))",
        "accent-foreground": "hsl(var(--accent-foreground))",
        danger: "hsl(var(--danger))",
        ring: "hsl(var(--ring))",
        harbor: {
          50: "rgb(var(--h-50) / <alpha-value>)",
          100: "rgb(var(--h-100) / <alpha-value>)",
          200: "rgb(var(--h-200) / <alpha-value>)",
          300: "rgb(var(--h-300) / <alpha-value>)",
          400: "rgb(var(--h-400) / <alpha-value>)",
          500: "rgb(var(--h-500) / <alpha-value>)",
          600: "rgb(var(--h-600) / <alpha-value>)",
          700: "rgb(var(--h-700) / <alpha-value>)",
          800: "rgb(var(--h-800) / <alpha-value>)",
          900: "rgb(var(--h-900) / <alpha-value>)",
          950: "rgb(var(--h-950) / <alpha-value>)",
        },
        brand: "rgb(var(--a-brand) / <alpha-value>)",
        surface: "rgb(var(--a-surface) / <alpha-value>)",
        "admin-bg": "rgb(var(--a-bg) / <alpha-value>)",
        sea: "rgb(var(--h-400) / <alpha-value>)",
        inkstone: "rgb(var(--a-ink) / <alpha-value>)",
        inkmute: "rgb(var(--a-mute) / <alpha-value>)",
      },
      boxShadow: {
        soft: "0 1px 2px rgba(15, 23, 42, 0.06), 0 6px 16px -8px rgba(15, 23, 42, 0.14)",
        glow: "0 1px 2px rgba(15, 23, 42, 0.18)",
      },
      keyframes: {
        halo: { "0%": { opacity: "0.45", transform: "scale(0.78)" }, "100%": { opacity: "0", transform: "scale(1.3)" } },
        stepshine: { "0%": { transform: "translateX(-100%)" }, "100%": { transform: "translateX(300%)" } },
        float: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-14px)" } },
        drift: { "0%,100%": { transform: "translate3d(0,0,0) scale(1)" }, "50%": { transform: "translate3d(30px,-24px,0) scale(1.12)" } },
        gradientShift: { "0%,100%": { backgroundPosition: "0% 50%" }, "50%": { backgroundPosition: "100% 50%" } },
        marquee: { from: { transform: "translateX(0)" }, to: { transform: "translateX(-50%)" } },
        pulseRing: { "0%": { boxShadow: "0 0 0 0 hsl(var(--accent) / 0.55)" }, "100%": { boxShadow: "0 0 0 14px hsl(var(--accent) / 0)" } },
        shine: { "0%": { transform: "translateX(-120%) skewX(-18deg)" }, "100%": { transform: "translateX(260%) skewX(-18deg)" } },
        wordIn: { "0%": { opacity: "0", transform: "translateY(60%)" }, "12%,88%": { opacity: "1", transform: "translateY(0)" }, "100%": { opacity: "0", transform: "translateY(-60%)" } },
      },
      animation: {
        float: "none",
        "float-slow": "none",
        drift: "drift 14s ease-in-out infinite",
        "gradient-shift": "none",
        marquee: "marquee 38s linear infinite",
        "pulse-ring": "pulseRing 1.8s ease-out infinite",
        shine: "none",
      },
      borderRadius: {
        "2xl": "1rem",
      },
    },
  },
  plugins: [],
};

export default config;
