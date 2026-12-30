import { createContext, useCallback, useContext } from 'react';

export const LangContext = createContext('en');
export const useLang = () => useContext(LangContext);

/** `L('English', 'Türkçe')` picks the text for the current language. */
export function useL() {
  const lang = useLang();
  return useCallback((en, tr) => (lang === 'tr' ? tr : en), [lang]);
}
