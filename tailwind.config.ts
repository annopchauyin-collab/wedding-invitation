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
          50: "#FDFCF7",
          100: "#F9F6EE",
          200: "#F1ECE1",
          300: "#E5DEC9",
        },
        sage: {
          50: "#F4F7F4",
          100: "#E3EBE3",
          200: "#C5D6C6",
          300: "#9EB8A0",
          400: "#78977A",
          500: "#5C7A5E",
          600: "#476049",
          700: "#394D3B",
          800: "#2E3E30",
          900: "#263328",
        },
        earth: {
          100: "#EFECE6",
          200: "#DFD7C8",
          300: "#C8B9A6",
          400: "#AC967E",
          500: "#8C735B",
          600: "#6E5844",
          700: "#544334",
          800: "#3D3126",
        },
        champagne: {
          200: "#F3E5AB",
          300: "#E6C786",
          400: "#D4AF37",
          500: "#B89328",
        },
      },
      fontFamily: {
        serif: ["var(--font-cormorant)", "var(--font-noto-serif-thai)", "serif"],
        sans: ["var(--font-prompt)", "sans-serif"],
      },
      boxShadow: {
        "envelope": "0 25px 50px -12px rgba(46, 62, 48, 0.28), 0 8px 20px -6px rgba(46, 62, 48, 0.15)",
        "card-3d": "0 30px 60px -15px rgba(38, 51, 40, 0.25), 0 0 1px 1px rgba(212, 175, 55, 0.25)",
        "glass": "0 8px 32px 0 rgba(57, 77, 59, 0.12)",
      },
    },
  },
  plugins: [],
};
export default config;

