import { useCallback, useState } from 'react';
import { useToast } from '../../src/index.js';
import { seeds } from './seed.js';

/**
 * Local data layer, one store per language. Replace this file with API calls in a real app.
 * `save(next)` returns false when the browser refuses to store the data.
 */
export function useStore(lang) {
  const key = `classic-admin:panel:${lang}`;
  const toast = useToast();
  const [db, setDb] = useState(() => {
    try {
      // Data saved by an older version may lack newer lists.
      return { ...seeds[lang], ...JSON.parse(localStorage.getItem(key)) };
    } catch {
      return seeds[lang];
    }
  });
  const save = useCallback(
    (next) => {
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        toast(
          lang === 'tr'
            ? 'Kaydedilemedi. Tarayıcı depolama iznini veya boş alanı kontrol edin.'
            : 'Could not save. Check the browser’s storage permission or free space.',
          { type: 'error' },
        );
        return false;
      }
      setDb(next);
      return true;
    },
    [key, lang, toast],
  );
  return [db, save];
}

export const readImage = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve({ id: Date.now() + Math.random(), src: reader.result, alt: file.name, title: file.name });
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
