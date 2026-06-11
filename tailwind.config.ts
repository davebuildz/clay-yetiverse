import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        base: {
          900: "#0b0a14",
          800: "#12101f",
          700: "#1a1730",
          600: "#241f42",
        },
        mint: "#9ff5d8",
        coral: "#ff9b8a",
        cream: "#f5ead6",
        lilac: "#c4b5fd",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      boxShadow: {
        glass: "0 8px 32px rgba(0,0,0,0.37)",
        glow: "0 0 24px rgba(159,245,216,0.35)",
      },
      backdropBlur: {
        xs: "2px",
      },
      keyframes: {
        float: {
          "0%,100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
        wave: {
          "0%,100%": { transform: "scaleY(0.4)" },
          "50%": { transform: "scaleY(1)" },
        },
        fall: {
          "0%": { transform: "translateY(-10vh) translateX(0)", opacity: "0" },
          "10%": { opacity: "0.8" },
          "100%": { transform: "translateY(110vh) translateX(40px)", opacity: "0" },
        },
      },
      animation: {
        float: "float 4s ease-in-out infinite",
        wave: "wave 1s ease-in-out infinite",
        fall: "fall linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
