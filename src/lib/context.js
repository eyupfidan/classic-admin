import { createContext } from 'react';
import { resolveLocale } from '../locales/index.js';

// Components also work without a provider: English strings and native dialogs.
export const ClassicContext = createContext({
  strings: resolveLocale('en'),
  toast: () => {},
  confirm: async ({ title, text } = {}) => window.confirm([title, text].filter(Boolean).join('\n\n')),
});

export const FieldContext = createContext(null);
export const ShellContext = createContext(null);
