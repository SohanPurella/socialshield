/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ss: {
          black:   "#080808",
          dark:    "#111111",
          surface: "#161616",
          card:    "#1a1a1a",
          red:     "#E53935",
          red2:    "#FF2D2D",
          muted:   "#555555",
          soft:    "#888888",
          text:    "#E0E0E0",
          green:   "#22C55E",
          yellow:  "#F59E0B",
          blue:    "#3B82F6",
        },
      },
      fontFamily: {
        display: ["'Syne'",           "sans-serif"],
        body:    ["'DM Sans'",        "sans-serif"],
        mono:    ["'JetBrains Mono'", "monospace"],
      },
    },
  },
  plugins: [],
};
