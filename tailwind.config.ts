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
        success: {
          DEFAULT: "hsl(var(--color-success))",
          soft: "hsl(var(--color-success-soft))",
        },
        warning: {
          DEFAULT: "hsl(var(--color-warning))",
          soft: "hsl(var(--color-warning-soft))",
        },
        danger: {
          DEFAULT: "hsl(var(--color-danger))",
          soft: "hsl(var(--color-danger-soft))",
        },
      },
      fontFamily: {
        sans: [
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "sans-serif",
        ],
        display: [
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "sans-serif",
        ],
      },
      borderRadius: {
        sm: "var(--radius-sm)",
        md: "var(--radius-md)",
        lg: "var(--radius-lg)",
        xl: "var(--radius-xl)",
      },
      boxShadow: {
        xs: "var(--shadow-xs)",
        sm: "var(--shadow-sm)",
        panel: "var(--shadow-md)",
      },
      transitionTimingFunction: { standard: "var(--ease-standard)" },
      transitionDuration: { fast: "var(--duration-fast)", normal: "var(--duration-normal)" },
    },
  },
  plugins: [],
};

export default config;
