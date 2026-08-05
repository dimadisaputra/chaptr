/** @type {import('tailwindcss').Config} */
module.exports = {
  // NOTE: Update this to include the paths to all of your component files.
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: "#E94560",
        background: "#0F0F0F",
        surface: "#1A1A1A",
        surface2: "#242424",
        textPrimary: "#FFFFFF",
        textSecondary: "#888888",
        border: "#2A2A2A",
        success: "#4CAF50",
      },
    },
  },
  plugins: [],
};
