import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        grotesk: ["Space Grotesk", "sans-serif"],
      },
      colors: {
        night: "#030207",
        plasma: {
          pink: "#FF00F5",
          cyan: "#00F0FF",
          gold: "#F2C94C",
        },
      },
      boxShadow: {
        neon: "0 0 40px rgba(0, 255, 255, 0.35)",
      },
      animation: {
        pulseGlow: "pulseGlow 2s ease-in-out infinite",
        float: "float 6s ease-in-out infinite",
        drift: "drift 14s linear infinite",
        flare: "flare 4s linear infinite",
      },
      keyframes: {
        pulseGlow: {
          "0%, 100%": { opacity: 0.8, filter: "blur(0px)" },
          "50%": { opacity: 1, filter: "blur(1px)" },
        },
        float: {
          "0%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-12px)" },
          "100%": { transform: "translateY(0px)" },
        },
        drift: {
          "0%": { backgroundPosition: "0% 50%" },
          "100%": { backgroundPosition: "200% 50%" },
        },
        flare: {
          "0%": { opacity: 0, transform: "scale(0.8)" },
          "10%": { opacity: 1, transform: "scale(1)" },
          "90%": { opacity: 1, transform: "scale(1.05)" },
          "100%": { opacity: 0, transform: "scale(1.1)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
