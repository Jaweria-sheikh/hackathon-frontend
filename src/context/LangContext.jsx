import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { ur } from '../i18n';

const LangContext = createContext();
export const useLang = () => useContext(LangContext);

export function LangProvider({ children }) {
  const [lang, setLang] = useState(localStorage.getItem('sahulat_lang') || 'en');

  useEffect(() => {
    localStorage.setItem('sahulat_lang', lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ur' ? 'rtl' : 'ltr';
  }, [lang]);

  const t = useCallback((key) => (lang === 'ur' ? ur[key] ?? key : key), [lang]);
  // pick(englishText, urduText): for names stored in the database in both languages
  const pick = useCallback((en, urText) => (lang === 'ur' && urText ? urText : en), [lang]);

  return <LangContext.Provider value={{ lang, setLang, t, pick }}>{children}</LangContext.Provider>;
}
