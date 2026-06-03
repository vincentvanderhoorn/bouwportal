/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,ts,jsx,tsx,html}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "-apple-system", "sans-serif"],
        display: ["Space Grotesk", "Inter", "sans-serif"],
      },
      colors: {
        primary: { 50:"#EFF5FF",100:"#DBE8FE",200:"#BFD7FE",300:"#93BBFD",400:"#4F9BF8",500:"#1C82F2",600:"#0071E3",700:"#005BB8",800:"#064A93",900:"#0A3F78" },
        accent:  { 400:"#FFB347",500:"#FF9F0A",600:"#F08C00",700:"#C26A00" },
        surface: { DEFAULT:"#FFFFFF", muted:"#F5F5F7", sunken:"#ECECEE" },
        border:  { DEFAULT:"#D2D2D7", strong:"#B8B8BF" },
        ink:     { DEFAULT:"#1D1D1F", muted:"#6E6E73", subtle:"#86868B", invert:"#FFFFFF" },
        success: { DEFAULT:"#34C759", text:"#157A3A", soft:"#E7F7EC" },
        warning: { DEFAULT:"#FF9500", text:"#9A5B00", soft:"#FFF1DE" },
        error:   { DEFAULT:"#FF3B30", text:"#B3261E", soft:"#FDE7E6" },
      },
      borderRadius: { md:"0.5rem", lg:"0.75rem", xl:"1rem" },
    },
  },
};
