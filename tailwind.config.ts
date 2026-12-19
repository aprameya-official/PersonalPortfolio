import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: 'class',
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    container: {
      center: true,
      padding: "15px",
      screens: {
        sm: "640px",
        md: "768px",
        lg: "1024px",
        xl: "1024px",
        "2xl": "1024px",
      },
    },
    fontFamily: {
      primary: "var(--font-fira-code)",
    },
    extend: {
      screens: {
        xs: "500px",
      },
      colors: {
        primary: {
          DEFAULT: "#f5f8ff",
          dark: "#101827",
        },
        secondary: {
          DEFAULT: "#eaf0fa",
          dark: "#1c283c",
        },
        gray: {
          DEFAULT: "rgb(var(--muted-rgb) / <alpha-value>)",
          dark: "#e6e6e6",
        },
        accent: {
          DEFAULT: "rgb(var(--accent-rgb) / <alpha-value>)",
          hover: "#2148AC",
          gradient1: "#2857C7",
          gradient2: "#2148AC",
          dark: "#91B9FF",
        },
      },
    },
  },
  plugins: [],
};
export default config;
