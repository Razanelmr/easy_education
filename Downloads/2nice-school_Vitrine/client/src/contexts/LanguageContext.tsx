import React, { createContext, useContext, useEffect, useState } from "react";
import { Language, LANGUAGES, DEFAULT_LANGUAGE, setLanguage as setLanguageUtil, getCurrentLanguage, translations } from "@/lib/i18n";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  languages: typeof LANGUAGES;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>(DEFAULT_LANGUAGE);
  const [isInitialized, setIsInitialized] = useState(false);

  // Initialize language from localStorage on mount
  useEffect(() => {
    const currentLang = getCurrentLanguage();
    setLanguageState(currentLang);
    setLanguageUtil(currentLang);
    setIsInitialized(true);
  }, []);

  const handleSetLanguage = (lang: Language) => {
    setLanguageState(lang);
    setLanguageUtil(lang);
  };

  // Get translation for current language
  const getTranslation = (key: string): string => {
  const keys = key.split(".");
  let value: any = translations[language];

  for (const k of keys) {
    value = value?.[k];
  }

  return typeof value === "string" ? value : key;
};

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage: handleSetLanguage,
        languages: LANGUAGES,
        t: getTranslation,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }
  return context;
}
