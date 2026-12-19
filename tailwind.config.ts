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
      primary: "var(--font-geist-sans)",
    },
    extend: {
      screens: {
        xs: "500px",
      },
      colors: {
        primary: {
          DEFAULT: "rgb(var(--surface) / <alpha-value>)",
          dark: "#101016",
        },
        secondary: {
          DEFAULT: "#eeedf6",
          dark: "#1d1d29",
        },
        gray: {
          DEFAULT: "rgb(var(--muted-rgb) / <alpha-value>)",
          dark: "#e6e6e6",
        },
        accent: {
          DEFAULT: "rgb(var(--accent-rgb) / <alpha-value>)",
          hover: "#5233be",
          gradient1: "#6545d9",
          gradient2: "#5233be",
          dark: "#b2a1ff",
        },
      },
    },
  },
  plugins: [],
};
export default config;
