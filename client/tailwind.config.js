export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#FAF9F6",
        surface: "#FFFFFF",
        ink: "#111111",
        slateMuted: "#4B5563",
        hairline: "#E2E0D8",
        ochre: "#B8860B",
        crimson: "#991B1B"
      },
      fontFamily: {
        serif: ['"Libre Baskerville"', "Georgia", "serif"],
        sans: ['"Source Sans 3"', "system-ui", "sans-serif"]
      }
    }
  },
  plugins: []
};
