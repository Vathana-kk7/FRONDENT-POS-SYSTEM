import { createContext, useContext, useEffect, useState } from "react";

const STORAGE_KEY = "pos-appearance-settings";
const defaults = {
  theme: "Light",
  primaryColor: "purple",
  sidebarStyle: "Light",
  compactMode: false,
};
const AppearanceContext = createContext(null);

function readAppearance() {
  const saved = window.localStorage.getItem(STORAGE_KEY);
  if (!saved) return defaults;

  try {
    const parsed = JSON.parse(saved);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return defaults;
    return {
      theme: ["Light", "Dark", "System"].includes(parsed.theme) ? parsed.theme : defaults.theme,
      primaryColor: ["purple", "blue", "green", "red", "orange", "cyan", "slate"].includes(parsed.primaryColor)
        ? parsed.primaryColor
        : defaults.primaryColor,
      sidebarStyle: ["Light", "Dark"].includes(parsed.sidebarStyle) ? parsed.sidebarStyle : defaults.sidebarStyle,
      compactMode: Boolean(parsed.compactMode),
    };
  } catch (error) {
    if (error instanceof SyntaxError) return defaults;
    throw error;
  }
}

export function AppearanceProvider({ children }) {
  const [appearance, setAppearance] = useState(readAppearance);

  useEffect(() => {
    const root = document.documentElement;
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)");
    const applyAppearance = () => {
      const isDark = appearance.theme === "Dark"
        || (appearance.theme === "System" && prefersDark.matches);
      root.dataset.theme = isDark ? "dark" : "light";
      root.dataset.sidebarStyle = appearance.sidebarStyle.toLowerCase();
      root.dataset.primaryColor = appearance.primaryColor;
      root.dataset.compactMode = String(appearance.compactMode);
    };

    applyAppearance();
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(appearance));
    prefersDark.addEventListener("change", applyAppearance);

    return () => prefersDark.removeEventListener("change", applyAppearance);
  }, [appearance]);

  const update = (key, value) => {
    setAppearance((current) => ({ ...current, [key]: value }));
  };

  return (
    <AppearanceContext.Provider
      value={{
        ...appearance,
        setTheme: (theme) => update("theme", theme),
        setPrimaryColor: (primaryColor) => update("primaryColor", primaryColor),
        setSidebarStyle: (sidebarStyle) => update("sidebarStyle", sidebarStyle),
        setCompactMode: (compactMode) => update("compactMode", compactMode),
      }}
    >
      {children}
    </AppearanceContext.Provider>
  );
}

export function useAppearance() {
  const context = useContext(AppearanceContext);
  if (!context) throw new Error("useAppearance must be used within AppearanceProvider");
  return context;
}
