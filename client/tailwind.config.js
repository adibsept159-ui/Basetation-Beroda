/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      gridTemplateColumns: {
        // Simple 16 column grid
        14: "repeat(14, minmax(0, 1fr))",
      },
      colors: {
        accent: "#011052",
        bg: {
          thin: "#DCE0E2",
          light: "#D5DADC",
          medium: "#C6CDD0",
          bold: "#BEC6CA",
        },
        alert: {
          red: "#661102",
          green: "#005a00",
          yellow: "#ff9600",
        },
      },
      keyframes: {
        "zoom-in": {
          "0%": { transform: "scale(0)" },
          "25%": { transform: "scale(0.5)" },
          "50%": { transform: "scale(0.8)" },
          "75%": { transform: "scale(1.1)" },
          "100%": { transform: "scale(1)" },
        },
        "zoom-out": {
          "0%": { transform: "scale(1)" },
          "25%": { transform: "scale(0.75)" },
          "50%": { transform: "scale(0.5)" },
          "75%": { transform: "scale(0.25)" },
          "100%": { transform: "scale(0)" },
        },
      },
      animation: {
        "popup-in": "zoom-in 0.3s ease-out",
        "popup-out": "zoom-out 0.3s ease-out",
      },
    },

    fontFamily: {
      poppins: ["poppins", "sans-serif"],
      quicksand: ["Quicksand", "sans-serif"],
    },
  },
  plugins: [require("daisyui")],
  daisyui: {
    themes: [],
  },
};
