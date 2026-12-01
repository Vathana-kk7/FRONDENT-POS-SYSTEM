import { createContext, useContext, useEffect, useState } from "react";

const STORAGE_KEY = "pos-general-settings";
const defaults = {
  storeName: "Top Most Systems Ltd",
  currency: "USD",
  dateFormat: "weekday",
  timeFormat: "12h",
  language: "en",
  timezone: "Asia/Phnom_Penh",
};
const GeneralSettingsContext = createContext(null);

function readSettings() {
  const saved = window.localStorage.getItem(STORAGE_KEY);
  if (!saved) return defaults;

  try {
    const parsed = JSON.parse(saved);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return defaults;
    return {
      storeName: typeof parsed.storeName === "string" ? parsed.storeName : defaults.storeName,
      currency: ["USD", "KHR", "EUR"].includes(parsed.currency) ? parsed.currency : defaults.currency,
      dateFormat: ["weekday", "dd/MM/yyyy", "MM/dd/yyyy", "yyyy-MM-dd"].includes(parsed.dateFormat)
        ? parsed.dateFormat
        : defaults.dateFormat,
      timeFormat: ["12h", "24h"].includes(parsed.timeFormat) ? parsed.timeFormat : defaults.timeFormat,
      language: ["en", "km"].includes(parsed.language) ? parsed.language : defaults.language,
      timezone: ["Asia/Phnom_Penh", "Asia/Bangkok", "UTC"].includes(parsed.timezone)
        ? parsed.timezone
        : defaults.timezone,
    };
  } catch (error) {
    if (error instanceof SyntaxError) return defaults;
    throw error;
  }
}

export function GeneralSettingsProvider({ children }) {
  const [settings, setSettings] = useState(readSettings);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.currency = settings.currency;
    root.dataset.dateFormat = settings.dateFormat;
    root.dataset.timeFormat = settings.timeFormat;
    root.dataset.language = settings.language;
    root.dataset.timezone = settings.timezone;
    root.lang = settings.language === "km" ? "km" : "en";
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  }, [settings]);

  const updateSetting = (key, value) => {
    setSettings((current) => ({ ...current, [key]: value }));
  };

  return (
    <GeneralSettingsContext.Provider value={{ ...settings, updateSetting }}>
      {children}
    </GeneralSettingsContext.Provider>
  );
}

export function useGeneralSettings() {
  const context = useContext(GeneralSettingsContext);
  if (!context) throw new Error("useGeneralSettings must be used within GeneralSettingsProvider");
  return context;
}
