import { createContext, useContext, useMemo, useState } from "react";
import { get, translations } from "./i18n.js";

/* Language state for the whole page. Components read text with T("a.b.0");
   switching language re-renders them. */

const STORAGE_KEY = "ais-its-language";
const LOCALES = ["en", "id"];
const DEFAULT = "en";

export function readStoredLanguage() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (LOCALES.includes(saved)) return saved;
  } catch {
    /* storage unavailable */
  }
  return DEFAULT;
}

export function storeLanguage(lang) {
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    /* keep the in-memory choice */
  }
}

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(readStoredLanguage);
  const value = useMemo(() => {
    const t = translations[lang];
    return { lang, setLang, t, T: (key) => get(t, key) ?? "" };
  }, [lang]);
  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => useContext(LanguageContext);
