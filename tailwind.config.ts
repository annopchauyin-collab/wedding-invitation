import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ivory: {
          50: "rgb(var(--color-ivory-50) / <alpha-value>)",
          100: "rgb(var(--color-ivory-100) / <alpha-value>)",
          200: "rgb(var(--color-ivory-200) / <alpha-value>)",
          300: "rgb(var(--color-ivory-300) / <alpha-value>)",
        },
        sage: {
          50: "rgb(var(--color-sage-50) / <alpha-value>)",
          100: "rgb(var(--color-sage-100) / <alpha-value>)",
          200: "rgb(var(--color-sage-200) / <alpha-value>)",
          300: "rgb(var(--color-sage-300) / <alpha-value>)",
          400: "rgb(var(--color-sage-400) / <alpha-value>)",
          500: "rgb(var(--color-sage-500) / <alpha-value>)",
          600: "rgb(var(--color-sage-600) / <alpha-value>)",
          700: "rgb(var(--color-sage-700) / <alpha-value>)",
          800: "rgb(var(--color-sage-800) / <alpha-value>)",
          900: "rgb(var(--color-sage-900) / <alpha-value>)",
        },
        earth: {
          100: "rgb(var(--color-earth-100) / <alpha-value>)",
          200: "rgb(var(--color-earth-200) / <alpha-value>)",
          300: "rgb(var(--color-earth-300) / <alpha-value>)",
          400: "rgb(var(--color-earth-400) / <alpha-value>)",
          500: "rgb(var(--color-earth-500) / <alpha-value>)",
          600: "rgb(var(--color-earth-600) / <alpha-value>)",
          700: "rgb(var(--color-earth-700) / <alpha-value>)",
          800: "rgb(var(--color-earth-800) / <alpha-value>)",
        },
        champagne: {
          200: "rgb(var(--color-champagne-200) / <alpha-value>)",
          300: "rgb(var(--color-champagne-300) / <alpha-value>)",
          400: "rgb(var(--color-champagne-400) / <alpha-value>)",
          500: "rgb(var(--color-champagne-500) / <alpha-value>)",
        },
      },
      fontFamily: {
        serif: [
          "var(--font-serif-active)",
          "var(--font-cormorant)",
          "var(--font-noto-serif-thai)",
          "serif",
        ],
        sans: ["var(--font-sans-active)", "var(--font-bai-jamjuree)", "sans-serif"],
      },
      boxShadow: {
        envelope:
          "0 25px 50px -12px rgb(var(--color-sage-800) / 0.28), 0 8px 20px -6px rgb(var(--color-sage-800) / 0.15)",
        "card-3d":
          "0 30px 60px -15px rgb(var(--color-sage-900) / 0.25), 0 0 1px 1px rgb(var(--color-champagne-400) / 0.25)",
        glass: "0 8px 32px 0 rgb(var(--color-sage-700) / 0.12)",
      },
    },
  },
  plugins: [],
};
export default config;
