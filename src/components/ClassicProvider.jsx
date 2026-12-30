import { useCallback, useMemo, useRef, useState } from 'react';
import { ClassicContext } from '../lib/context.js';
import { cx } from '../lib/utils.js';
import { resolveLocale } from '../locales/index.js';
import { Button } from './Button.jsx';
import { ConfirmDialog } from './Modal.jsx';
import { ToastRegion } from './Toast.jsx';

/**
 * Root of every Classic Admin app: language, color scheme, toasts and confirmation dialogs.
 * @param {string|object} [props.locale='en'] - `'en'`, `'tr'` or an object made with `defineLocale`
 * @param {object} [props.strings] - Overrides for single strings of the active locale
 * @param {string} [props.scheme='default'] - Color scheme name, see `schemes`
 */
export function ClassicProvider({ locale = 'en', strings: overrides, scheme = 'default', className, children, ...rest }) {
  const strings = useMemo(() => resolveLocale(locale, overrides), [locale, overrides]);
  const [toasts, setToasts] = useState([]);
  const [question, setQuestion] = useState(null);
  const nextId = useRef(0);

  const dismiss = useCallback((id) => setToasts((list) => list.filter((t) => t.id !== id)), []);
  const toast = useCallback((text, options = {}) => {
    const id = ++nextId.current;
    // Three at a time is plenty; older ones make room.
    setToasts((list) => [...list, { id, text, ...options }].slice(-3));
    return id;
  }, []);
  const confirm = useCallback(
    (options) =>
      new Promise((resolve) => {
        setQuestion((previous) => {
          previous?.resolve(false);
          return { ...options, resolve };
        });
      }),
    [],
  );
  const answer = (value) => {
    question.resolve(value);
    setQuestion(null);
  };

  const context = useMemo(() => ({ strings, toast, confirm }), [strings, toast, confirm]);

  return (
    <ClassicContext value={context}>
      <div className={cx('cl', className)} data-scheme={scheme} lang={strings.code} dir={strings.dir} {...rest}>
        {children}
        <ConfirmDialog
          open={Boolean(question)}
          title={question?.title}
          confirmLabel={question?.confirmLabel}
          cancelLabel={question?.cancelLabel}
          danger={question?.danger}
          onConfirm={() => answer(true)}
          onCancel={() => answer(false)}
        >
          {question?.text}
        </ConfirmDialog>
        <ToastRegion toasts={toasts} onDismiss={dismiss} Action={Button} />
      </div>
    </ClassicContext>
  );
}
