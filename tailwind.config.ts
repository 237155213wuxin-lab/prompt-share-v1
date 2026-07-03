import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        cyanfire: "#26f6ff",
        ink: "#050608",
        panel: "rgba(11, 17, 23, 0.72)",
      },
      boxShadow: {
        glow: "0 0 40px rgba(38, 246, 255, 0.16)",
      },
      backdropBlur: {
        glass: "18px",
      },
    },
  },
  plugins: [],
};

export default config;
