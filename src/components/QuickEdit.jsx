import { useEffect, useRef } from 'react';
import { useStrings } from '../lib/hooks.js';
import { cx } from '../lib/utils.js';
import { Button } from './Button.jsx';

/**
 * The form that opens inside a `ListTable` row. Return it from `quickEdit` or `bulkEdit`.
 * Put the fields in groups; each direct child becomes a column.
 * @param {(data: FormData) => void|Promise<void>} props.onSave - Runs on Update and on Enter; receives the values of all fields that have a `name`
 * @param {Function} props.onCancel - Runs on Cancel and on Escape; pass the `close` you received
 * @param {string} [props.title] - Heading; "Quick Edit" when empty
 * @param {boolean} [props.busy] - Shows progress on the button
 * @param {ReactNode} props.children - Fields
 */
export function QuickEdit({ onSave, onCancel, title, busy, className, children, ...rest }) {
  const t = useStrings();
  const form = useRef(null);
  useEffect(() => {
    form.current?.querySelector('input, select, textarea')?.focus();
  }, []);
  return (
    <form
      ref={form}
      className={cx('cl-quick-edit', className)}
      onSubmit={(e) => {
        e.preventDefault();
        if (!busy) onSave(new FormData(e.currentTarget));
      }}
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || e.defaultPrevented) return;
        e.stopPropagation();
        onCancel();
      }}
      noValidate
      {...rest}
    >
      <h3>{title ?? t.quickEdit}</h3>
      <div className="cl-quick-edit-fields">{children}</div>
      <footer>
        <Button type="submit" variant="primary" busy={busy}>
          {t.update}
        </Button>
        <Button onClick={() => onCancel()}>{t.cancel}</Button>
      </footer>
    </form>
  );
}
