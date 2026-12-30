import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { FieldContext, ClassicContext } from './context.js';

/** Value-first state that works both controlled and uncontrolled. */
export function useControlled(value, defaultValue, onChange) {
  const [inner, setInner] = useState(defaultValue);
  const controlled = value !== undefined;
  const set = useCallback(
    (next, ...rest) => {
      if (!controlled) setInner(next);
      onChange?.(next, ...rest);
    },
    [controlled, onChange],
  );
  return [controlled ? value : inner, set];
}

/** The active locale: every visible string plus `code` and `dir`. */
export const useStrings = () => useContext(ClassicContext).strings;

/** `toast(text, { type, action, duration })` */
export const useToast = () => useContext(ClassicContext).toast;

/** `await confirm({ title, text, confirmLabel, danger })` resolves to true or false. */
export const useConfirm = () => useContext(ClassicContext).confirm;

/** Connects a control to the surrounding <Field>. Own props win. */
export function useField({ id, required, 'aria-describedby': describedBy, 'aria-invalid': invalid, ...rest } = {}) {
  const field = useContext(FieldContext);
  return {
    ...rest,
    id: id ?? field?.id,
    required: required ?? field?.required,
    'aria-describedby': describedBy ?? field?.describedBy,
    'aria-invalid': invalid ?? (field?.invalid || undefined),
  };
}

/** Always-current reference to a callback, for listeners that should not re-subscribe. */
export function useLatest(value) {
  const ref = useRef(value);
  useEffect(() => {
    ref.current = value;
  });
  return ref;
}
