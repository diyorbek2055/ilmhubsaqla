import React, { createContext, useContext, useState, useEffect } from 'react';
import { Language } from '../types';
import { uz } from './uz';
import { ru } from './ru';
import { en } from './en';
import { krill } from './krill';

export const translations = {
  uz,
  ru,
  en,
  krill,
};

export type TranslationsType = typeof uz;

interface I18nContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: TranslationsType;
}

const I18nContext = createContext<I18nContextType | null>(null);

const STORAGE_KEY = 'ilmhubsaqla_lang';

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) as Language;
      if (saved && ['uz', 'ru', 'en', 'krill'].includes(saved)) {
        return saved;
      }
      // Detect browser language
      const browserLang = navigator.language.toLowerCase();
      if (browserLang.startsWith('ru')) return 'ru';
      if (browserLang.startsWith('en')) return 'en';
      return 'uz';
    } catch {
      return 'uz';
    }
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    try {
      localStorage.setItem(STORAGE_KEY, lang);
      document.documentElement.lang = lang === 'krill' ? 'uz-Cyrl' : lang;
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    try {
      document.documentElement.lang = language === 'krill' ? 'uz-Cyrl' : language;
    } catch (e) {
      console.error(e);
    }
  }, [language]);

  const currentTranslation = translations[language] || translations.uz;

  return (
    <I18nContext.Provider value={{ language, setLanguage, t: currentTranslation }}>
      {children}
    </I18nContext.Provider>
  );
};

export const useI18n = () => {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error('useI18n must be used within an I18nProvider');
  }
  return context;
};
