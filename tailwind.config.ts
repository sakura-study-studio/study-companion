import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        lavender: {
          50: "#FAF7FF",
          100: "#F3ECFF",
          200: "#E6D9FF",
          300: "#D2BAFF",
          400: "#B794F6",
          500: "#9B6DF0",
          600: "#7E4BD9",
          700: "#6535B8",
          800: "#4F2991",
          900: "#3B1E6E",
        },
        blossom: {
          50: "#FFF7FB",
          100: "#FFEBF5",
          200: "#FFD1E8",
          300: "#FFAAD4",
          400: "#F47BB7",
          500: "#E05297",
        },
        cream: {
          50: "#FFFDF9",
          100: "#FFF8EB",
          200: "#FDEEC9",
        },
        mint: {
          50: "#F2FBF7",
          100: "#DCF5EA",
          200: "#B5EAD4",
          500: "#2E9E72",
          700: "#1D7050",
        },
      },
      fontFamily: {
        sans: [
          "var(--font-quicksand)",
          "var(--font-noto-hk)",
          "PingFang HK",
          "Microsoft JhengHei",
          "sans-serif",
        ],
        serif: [
          "Kaiti TC",
          "BiauKai",
          "DFKai-SB",
          "STKaiti",
          "var(--font-noto-hk)",
          "serif",
        ],
      },
      boxShadow: {
        soft: "0 8px 24px -6px rgba(126, 75, 217, 0.12), 0 2px 6px -2px rgba(126, 75, 217, 0.06)",
        card: "0 4px 16px -4px rgba(101, 53, 184, 0.09), 0 1px 3px rgba(101, 53, 184, 0.05)",
      },
      borderRadius: {
        "2xl": "1.25rem",
        "3xl": "1.75rem",
      },
    },
  },
  plugins: [],
};
export default config;
