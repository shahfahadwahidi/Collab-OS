import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        canvas: "hsl(var(--canvas))",
        surface: "hsl(var(--surface))",
        ink: "hsl(var(--ink))",
        muted: "hsl(var(--muted))",
        line: "hsl(var(--line))",
        violet: {
          DEFAULT: "hsl(var(--violet))",
          soft: "hsl(var(--violet-soft))",
          deep: "hsl(var(--violet-deep))",
        },
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "ui-sans-serif", "system-ui"],
        display: ["var(--font-geist-sans)", "ui-sans-serif", "system-ui"],
      },
      boxShadow: { panel: "0 18px 50px -28px rgba(19, 27, 52, 0.3)" },
    },
  },
  plugins: [],
};

export default config;
