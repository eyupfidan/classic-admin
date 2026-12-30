import { useEffect, useId, useRef } from 'react';
import { useStrings } from '../lib/hooks.js';
import { cx } from '../lib/utils.js';
import { Button } from './Button.jsx';
import { Icon } from './Icon.jsx';

/**
 * A dialog on the native `<dialog>` element, so focus stays inside and Escape closes it.
 * @param {boolean} props.open - Whether the dialog is shown
 * @param {Function} props.onClose - Called on Escape, backdrop click and the close button
 * @param {string} props.title - Heading
 * @param {ReactNode} [props.footer] - Right-aligned action row
 * @param {'small'|'normal'|'large'} [props.size='normal'] - Width
 */
export function Modal({ open, onClose, title, footer, size = 'normal', className, children, ...rest }) {
  const t = useStrings();
  const ref = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!open || !dialog || dialog.open) return undefined;
    const previous = document.activeElement;
    if (dialog.showModal) dialog.showModal();
    else dialog.setAttribute('open', '');
    // Without this the browser would always start on the close button.
    dialog.querySelector('[data-autofocus]')?.focus();
    return () => previous?.focus?.();
  }, [open]);

  if (!open) return null;
  const own = (handler) => (e) => e.target === e.currentTarget && handler(e);
  return (
    <dialog
      ref={ref}
      className={cx('cl-modal', size !== 'normal' && `is-${size}`, className)}
      aria-labelledby={titleId}
      // `cancel` and `close` also bubble up from file inputs and nested dialogs.
      onCancel={own((e) => {
        e.preventDefault();
        onClose();
      })}
      onClose={own(() => onClose())}
      onPointerDown={own((e) => {
        const box = e.currentTarget.getBoundingClientRect();
        const outside = e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom;
        if (outside) onClose();
      })}
      {...rest}
    >
      <header className="cl-modal-header">
        <h2 id={titleId}>{title}</h2>
        <button type="button" className="cl-modal-close" aria-label={t.close} onClick={() => onClose()}>
          <Icon name="no-alt" />
        </button>
      </header>
      <div className="cl-modal-body">{children}</div>
      {footer && <footer className="cl-modal-footer">{footer}</footer>}
    </dialog>
  );
}

/**
 * A panel that covers one side of the window. Takes the same props as Modal.
 * @param {boolean} props.open - Whether the drawer is shown
 * @param {Function} props.onClose - Called when it should close
 * @param {string} props.title - Heading
 * @param {'end'|'start'} [props.side='end'] - Edge of the window
 * @param {ReactNode} [props.footer] - Action row
 */
export function Drawer({ side = 'end', className, ...rest }) {
  return <Modal className={cx('cl-drawer', `is-${side}`, className)} {...rest} />;
}

/**
 * A yes/no question. `useConfirm()` opens the same dialog from code and returns a promise.
 * @param {boolean} props.open - Whether the dialog is shown
 * @param {string} [props.title] - Question
 * @param {string} [props.confirmLabel] - Text of the confirming button
 * @param {boolean} [props.danger] - Marks the action as destructive
 * @param {Function} props.onConfirm - Called on yes
 * @param {Function} props.onCancel - Called on no
 * @param {string} [props.cancelLabel] - Text of the cancelling button
 */
export function ConfirmDialog({ open, title, confirmLabel, cancelLabel, danger, onConfirm, onCancel, children }) {
  const t = useStrings();
  return (
    <Modal
      open={open}
      onClose={onCancel}
      title={title ?? t.confirmTitle}
      size="small"
      role="alertdialog"
      footer={
        <>
          <Button onClick={onCancel} data-autofocus={danger ? '' : undefined}>{cancelLabel ?? t.cancel}</Button>
          <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm} data-autofocus={danger ? undefined : ''}>
            {confirmLabel ?? t.confirm}
          </Button>
        </>
      }
    >
      {children}
    </Modal>
  );
}
