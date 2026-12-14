import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // 파스텔 감성 팔레트
        cream: "#FBF6F0",
        rose: {
          DEFAULT: "#E8C5C5",
          light: "#F4E3E3",
          deep: "#9E5F63", // 흰 글자 대비 4.9:1 (WCAG AA)
        },
        sage: {
          DEFAULT: "#C7D2C0",
          light: "#E2E9DD",
          deep: "#53694B", // 연한 초록 배경 위 글자 대비 4.8:1
        },
        lavender: {
          DEFAULT: "#DCD3E8",
          light: "#EEE9F3",
        },
        ink: "#5C4A45", // 톤다운 브라운 텍스트
        "ink-soft": "#6B5851", // 크림 배경 대비 6.2:1
      },
      fontFamily: {
        sans: ["var(--font-pretendard)", "system-ui", "sans-serif"],
        serif: ["var(--font-gowun)", "serif"],
      },
      boxShadow: {
        soft: "0 8px 30px rgba(92, 74, 69, 0.08)",
        "soft-lg": "0 16px 50px rgba(92, 74, 69, 0.12)",
      },
      borderRadius: {
        "4xl": "2rem",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(24px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "nav-progress": {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(300%)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.8s ease-out forwards",
        float: "float 4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
