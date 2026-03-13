import { createContext, useContext, useState, useEffect } from "react";

export type ThemeColor = "blue" | "gold" | "pink";

interface Theme {
  bg: string;
  bgGradient: string;
  accent: string;
  accentHover: string;
  accentText: string;
  sidebar: string;
  name: string;
  emoji: string;
}

export const themes: Record<ThemeColor, Theme> = {
  blue: {
    bg: "#1e3c72",
    bgGradient: "linear-gradient(135deg, #1e3c72 0%, #2a5298 50%, #1e3c72 100%)",
    accent: "#FFD700",
    accentHover: "#ffed4e",
    accentText: "#1e3c72",
    sidebar: "from-blue-950 to-blue-900",
    name: "الأزرق الملكي",
    emoji: "💙",
  },
  gold: {
    bg: "#7c4a00",
    bgGradient: "linear-gradient(135deg, #7c4a00 0%, #b8860b 50%, #7c4a00 100%)",
    accent: "#FFD700",
    accentHover: "#ffe44d",
    accentText: "#5c3600",
    sidebar: "from-yellow-950 to-yellow-900",
    name: "الذهبي الرومانسي",
    emoji: "💛",
  },
  pink: {
    bg: "#7b1a4b",
    bgGradient: "linear-gradient(135deg, #7b1a4b 0%, #c2185b 50%, #7b1a4b 100%)",
    accent: "#FFB6C1",
    accentHover: "#ffcdd2",
    accentText: "#6d0030",
    sidebar: "from-pink-950 to-pink-900",
    name: "الوردي الرقيق",
    emoji: "🩷",
  },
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
  document.body.style.background = t.bgGradient;
  document.documentElement.style.setProperty("--theme-accent", t.accent);
  document.documentElement.style.setProperty("--theme-accent-hover", t.accentHover);
  document.documentElement.style.setProperty("--theme-accent-text", t.accentText);
}

export function useTheme() {
  return useContext(ThemeContext);
}
