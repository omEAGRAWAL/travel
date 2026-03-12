import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        sand: "#f5efe5",
        clay: "#d9c3a9",
        tide: "#0d4f59",
        surf: "#1f7a8c",
        palm: "#2f6f4f",
        ember: "#db7c26",
      },
      boxShadow: {
        card: "0 20px 45px rgba(24, 57, 63, 0.12)",
      },
      fontFamily: {
        sans: ["var(--font-body)", "sans-serif"],
        serif: ["var(--font-heading)", "serif"],
      },
    },
  },
  plugins: [],
};

export default config;
