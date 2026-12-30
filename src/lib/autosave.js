import { useCallback, useEffect, useRef, useState } from 'react';
import { useLatest } from './hooks.js';

/**
 * Saves a value while people work. `save(value)` runs `delay` ms after the last change, and at least every
 * `maxWait` ms while the changes go on. A failed save is tried again. Pass a new object or string for every change.
 * Returns `{ status, savedAt, flush, reset }`. Call `reset(value)` after a manual save.
 */
export function useAutosave(value, save, { delay = 5000, maxWait = 30_000, enabled = true } = {}) {
  const [state, setState] = useState({ status: 'idle', savedAt: null });
  const saved = useRef(value);
  const latest = useRef(value);
  const timer = useRef(0);
  const since = useRef(null);
  const running = useRef(null);
  const saveNow = useLatest(save);
  latest.current = value;

  const flush = useCallback(async () => {
    clearTimeout(timer.current);
    // One request at a time, so an older text can never overwrite a newer one.
    if (running.current) await running.current;
    const current = latest.current;
    if (current === saved.current) return true;
    since.current = null;
    setState((old) => ({ ...old, status: 'saving' }));
    running.current = (async () => {
      try {
        await saveNow.current(current);
        saved.current = current;
        setState({ status: latest.current === current ? 'saved' : 'waiting', savedAt: new Date() });
        return true;
      } catch {
        setState((old) => ({ ...old, status: 'failed' }));
        return false;
      }
    })();
    const ok = await running.current;
    running.current = null;
    return ok;
  }, [saveNow]);

  useEffect(() => {
    if (!enabled || value === saved.current) return undefined;
    since.current ??= Date.now();
    setState((old) => (old.status === 'saving' || old.status === 'failed' ? old : { ...old, status: 'waiting' }));
    const wait = Math.max(0, Math.min(delay, since.current + maxWait - Date.now()));
    const attempt = async (after) => {
      timer.current = setTimeout(async () => {
        if (!(await flush())) attempt(Math.min(60_000, Math.max(1000, after * 2)));
      }, after);
    };
    attempt(wait);
    return () => clearTimeout(timer.current);
  }, [value, enabled, delay, maxWait, flush]);

  const reset = useCallback((next) => {
    clearTimeout(timer.current);
    since.current = null;
    saved.current = next;
    setState((old) => ({ ...old, status: 'idle' }));
  }, []);
  return { ...state, flush, reset };
}
