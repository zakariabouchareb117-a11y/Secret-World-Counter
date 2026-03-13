import { createContext, useContext, useState, useEffect } from "react";

export type ThemeColor = "blue" | "gold" | "pink" | "mixed";

interface Theme {
  accent: string;
  accentHover: string;
  accentText: string;
  name: string;
  emoji: string;
  isAnimated: boolean;
}

export const themes: Record<ThemeColor, Theme> = {
  blue: {
    accent: "#FFD700",
    accentHover: "#ffe94d",
    accentText: "#1e3c72",
    name: "الأزرق الملكي",
    emoji: "💙",
    isAnimated: false,
  },
  gold: {
    accent: "#FFD700",
    accentHover: "#ffe44d",
    accentText: "#7c4a00",
    name: "الذهبي الرومانسي",
    emoji: "💛",
    isAnimated: false,
  },
  pink: {
    accent: "#FFB6C1",
    accentHover: "#ffd0d8",
    accentText: "#6d0030",
    name: "الوردي الرقيق",
    emoji: "🩷",
    isAnimated: false,
  },
  mixed: {
    accent: "#FFD700",
    accentHover: "#ffe44d",
    accentText: "#1e1e4a",
    name: "قوس قزح الحب",
    emoji: "🌈",
    isAnimated: true,
  },
};

const gradients: Record<ThemeColor, string> = {
  blue: "linear-gradient(135deg, #0f1f4a 0%, #1e3c72 40%, #2a5298 70%, #1e3c72 100%)",
  gold: "linear-gradient(135deg, #3d1e00 0%, #7c4a00 40%, #b8860b 70%, #7c4a00 100%)",
  pink: "linear-gradient(135deg, #3d0020 0%, #7b1a4b 40%, #c2185b 70%, #7b1a4b 100%)",
  mixed: "", // handled by CSS animation
};

interface ThemeContextType {
  themeColor: ThemeColor;
  theme: Theme;
  setThemeColor: (c: ThemeColor) => void;
}

const ThemeContext = createContext<ThemeContextType>({
  themeColor: "blue",
  theme: themes.blue,
  setThemeColor: () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [themeColor, setThemeColorState] = useState<ThemeColor>(
    () => (localStorage.getItem("themeColor") as ThemeColor) || "blue"
  );

  const setThemeColor = (c: ThemeColor) => {
    setThemeColorState(c);
    localStorage.setItem("themeColor", c);
    applyTheme(c);
  };

  useEffect(() => {
    applyTheme(themeColor);
  }, [themeColor]);

  return (
    <ThemeContext.Provider value={{ themeColor, theme: themes[themeColor], setThemeColor }}>
      {children}
    </ThemeContext.Provider>
  );
}

function applyTheme(color: ThemeColor) {
  const t = themes[color];
  document.documentElement.style.setProperty("--theme-accent", t.accent);
  document.documentElement.style.setProperty("--theme-accent-hover", t.accentHover);
  document.documentElement.style.setProperty("--theme-accent-text", t.accentText);

  if (color === "mixed") {
    document.body.style.background = "";
    document.body.classList.add("theme-mixed");
    document.body.classList.remove("theme-blue", "theme-gold", "theme-pink");
  } else {
    document.body.style.background = gradients[color];
    document.body.classList.remove("theme-mixed");
    document.body.classList.remove("theme-blue", "theme-gold", "theme-pink");
    document.body.classList.add(`theme-${color}`);
  }
}

export function useTheme() {
  return useContext(ThemeContext);
}
