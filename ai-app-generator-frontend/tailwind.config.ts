import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Base surfaces — layered depth system
        surface: {
          0: "#070A0F",   // true base / page bg
          1: "#0D1117",   // panels, sidebars
          2: "#131920",   // cards, raised areas
          3: "#1A2130",   // hover states, inputs
          4: "#212840",   // active / selected
        },
        border: {
          DEFAULT: "#1E2535",
          muted: "#151C28",
          bright: "#2D3A50",
        },
        ink: "#070A0F",
        "ink-raised": "#0D1117",
        "ink-line": "#1E2535",
        // Text
        text: {
          primary: "#E8ECF4",
          secondary: "#8695AA",
          tertiary: "#4A5568",
          disabled: "#2D3748",
        },
        paper: "#E8ECF4",
        muted: "#8695AA",
        // Accents
        amber: {
          DEFAULT: "#F0A500",
          bright: "#FFB800",
          dim: "#7A5400",
          muted: "#3D2A00",
        },
        teal: {
          DEFAULT: "#00D4AA",
          dim: "#006655",
          muted: "#002F27",
        },
        coral: {
          DEFAULT: "#FF4D6A",
          dim: "#7A2030",
          muted: "#3D0F18",
        },
        violet: {
          DEFAULT: "#A78BFA",
          dim: "#4C3590",
          muted: "#251A48",
        },
        blue: {
          DEFAULT: "#3B82F6",
          dim: "#1E3A7A",
          muted: "#0F1E3D",
        },
      },
      fontFamily: {
        mono: ["JetBrains Mono", "ui-monospace", "SFMono-Regular", "Menlo", "Consolas", "monospace"],
        sans: ["Inter", "ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
      },
      borderRadius: {
        xs: "2px",
        sm: "4px",
        DEFAULT: "6px",
        md: "8px",
        lg: "12px",
      },
      boxShadow: {
        "card": "0 1px 3px rgba(0,0,0,0.4), 0 1px 2px rgba(0,0,0,0.3)",
        "panel": "0 4px 24px rgba(0,0,0,0.6), 0 1px 4px rgba(0,0,0,0.4)",
        "amber-glow": "0 0 20px rgba(240,165,0,0.15), 0 0 40px rgba(240,165,0,0.05)",
        "inset-top": "inset 0 1px 0 rgba(255,255,255,0.05)",
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "shimmer": "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.04) 50%, transparent 100%)",
      },
      animation: {
        "shimmer": "shimmer 1.5s infinite",
        "fade-in": "fadeIn 0.3s ease-out",
        "slide-up": "slideUp 0.25s ease-out",
      },
      keyframes: {
        shimmer: { "0%, 100%": { backgroundPosition: "-200% 0" }, "50%": { backgroundPosition: "200% 0" } },
        fadeIn: { from: { opacity: "0" }, to: { opacity: "1" } },
        slideUp: { from: { opacity: "0", transform: "translateY(6px)" }, to: { opacity: "1", transform: "translateY(0)" } },
      },
    },
  },
  plugins: [],
};

export default config;
