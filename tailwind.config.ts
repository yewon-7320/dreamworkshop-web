import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ivory: "#FAF8F4",
        paper: "#FFFDF8",
        stone: {
          DEFAULT: "#F2EFE9",
          200: "#E7E3DB",
          300: "#D8D3C8",
        },
        ink: {
          DEFAULT: "#171615",
          soft: "#3B3935",
          muted: "#6B675F",
        },
        coral: {
          DEFAULT: "#E05A47",
          dark: "#BE4130",
        },
        amber: {
          DEFAULT: "#D9822B",
          dark: "#9A5510",
          soft: "#F5C56B",
        },
        night: "#111216",
        midnight: "#1B1D26",
      },
      fontFamily: {
        sans: [
          '"Pretendard Variable"',
          "Pretendard",
          "-apple-system",
          "BlinkMacSystemFont",
          '"Apple SD Gothic Neo"',
          '"Noto Sans KR"',
          '"Malgun Gothic"',
          "sans-serif",
        ],
        serif: [
          '"Noto Serif KR"',
          '"Nanum Myeongjo"',
          "Georgia",
          "serif",
        ],
      },
      boxShadow: {
        card: "0 26px 54px -30px rgba(30, 22, 12, 0.34), 0 2px 6px rgba(30, 22, 12, 0.04)",
        soft: "0 14px 30px -22px rgba(30, 22, 12, 0.32)",
        lift: "0 30px 60px -28px rgba(23, 22, 21, 0.45)",
      },
      borderRadius: {
        "4xl": "2rem",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(14px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "pulse-dot": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.35" },
        },
        "story-fill": {
          "0%": { transform: "scaleX(0)" },
          "100%": { transform: "scaleX(1)" },
        },
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        "float-slow": {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.6s ease-out both",
        "pulse-dot": "pulse-dot 2s ease-in-out infinite",
        "story-fill": "story-fill 4.6s linear forwards",
        marquee: "marquee 32s linear infinite",
        "float-slow": "float-slow 6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
