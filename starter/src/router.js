import { useSyncExternalStore } from 'react';

let shown = window.location.hash;
const listeners = new Set();

/** Set `guard.ask` to a function that resolves to true when the page may be left. */
export const guard = { ask: null };

window.addEventListener('hashchange', async () => {
  const next = window.location.hash;
  if (next === shown) return;
  if (guard.ask) {
    window.history.replaceState(null, '', shown || '#/');
    if (!(await guard.ask())) return;
    guard.ask = null;
    window.history.pushState(null, '', next);
  }
  shown = next;
  window.scrollTo(0, 0);
  listeners.forEach((listener) => listener());
});

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** `#/posts/3` becomes `['posts', '3']`. */
export function useRoute() {
  const hash = useSyncExternalStore(subscribe, () => shown);
  return hash.replace(/^#\/?/, '').split('/').filter(Boolean);
}

export const go = (path) => {
  window.location.hash = `/${path}`;
};
