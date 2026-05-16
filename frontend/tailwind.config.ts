import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#111827",
        clinic: {
          50: "#eefdf8",
          100: "#d5f7ec",
          500: "#16a67d",
          600: "#0e8465",
          700: "#0b6a53",
        },
        coral: {
          500: "#e86f51",
          600: "#d8583c",
        },
      },
      boxShadow: {
        panel: "0 18px 45px rgba(17, 24, 39, 0.10)",
      },
    },
  },
  plugins: [],
} satisfies Config;
