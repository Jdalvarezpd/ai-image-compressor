import React, { createContext, useState, useContext } from 'react';
import { translations } from '../utils/translations';

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
  // Try to get saved language from localStorage, default to 'es'
  const savedLang = localStorage.getItem('app_language');
  const [language, setLanguage] = useState(savedLang || 'es');

  const toggleLanguage = () => {
    const newLang = language === 'es' ? 'en' : 'es';
    setLanguage(newLang);
    localStorage.setItem('app_language', newLang);
  };

  const t = (key, params = {}) => {
    let text = translations[language][key] || key;
    // Replace params like {limit}
    Object.keys(params).forEach(param => {
      text = text.replace(`{${param}}`, params[param]);
    });
    return text;
  };

  return (
    <LanguageContext.Provider value={{ language, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
