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
          soft: "#33312C",
          muted: "#56524B",
        },
        story: {
          DEFAULT: "#F59E0B",
          soft: "#FFEBC9",
          deep: "#7C4A04",
        },
        hero: {
          DEFAULT: "#4F7CFF",
          soft: "#DDE8FF",
          deep: "#1E3A9C",
        },
        edu: {
          DEFAULT: "#1FA971",
          soft: "#D5F5E3",
          deep: "#0B5B3D",
        },
        berry: {
          DEFAULT: "#E85D8A",
          soft: "#FFE1EC",
          deep: "#9E2352",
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
        story: "0 18px 36px -20px rgba(245, 158, 11, 0.55)",
        hero: "0 18px 36px -20px rgba(79, 124, 255, 0.55)",
        edu: "0 18px 36px -20px rgba(31, 169, 113, 0.5)",
        berry: "0 18px 36px -20px rgba(232, 93, 138, 0.5)",
        pop: "0 12px 26px -12px rgba(224, 90, 71, 0.62)",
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
        pop: {
          "0%": { transform: "scale(1)" },
          "40%": { transform: "scale(1.05) rotate(-1.2deg)" },
          "100%": { transform: "scale(1)" },
        },
        wiggle: {
          "0%, 100%": { transform: "rotate(-5deg)" },
          "50%": { transform: "rotate(5deg)" },
        },
        bob: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-4px)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.6s ease-out both",
        "pulse-dot": "pulse-dot 2s ease-in-out infinite",
        "story-fill": "story-fill 4.6s linear forwards",
        marquee: "marquee 32s linear infinite",
        "float-slow": "float-slow 6s ease-in-out infinite",
        pop: "pop 0.45s ease-out both",
        wiggle: "wiggle 2.6s ease-in-out infinite",
        bob: "bob 3.2s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
