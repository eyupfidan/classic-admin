import { useEffect, useRef } from 'react';
import { useLatest, useStrings } from '../lib/hooks.js';
import { cx } from '../lib/utils.js';
import { Icon } from './Icon.jsx';

function Toast({ toast, onDismiss, Action }) {
  const t = useStrings();
  const { id, text, type, action, duration = action ? 8000 : 3400 } = toast;
  const dismiss = useLatest(() => onDismiss(id));
  const timer = useRef(0);
  const start = () => {
    clearTimeout(timer.current);
    if (duration) timer.current = setTimeout(() => dismiss.current(), duration);
  };
  const stop = () => clearTimeout(timer.current);
  useEffect(() => {
    start();
    return stop;
  }, [duration]);
  return (
    <div className={cx('cl-toast', type && `is-${type}`)} onPointerEnter={stop} onPointerLeave={start} onFocus={stop} onBlur={start}>
      <span>{text}</span>
      {action && (
        <Action
          variant="link"
          onClick={() => {
            action.onClick();
            onDismiss(id);
          }}
        >
          {action.label}
        </Action>
      )}
      <button type="button" className="cl-toast-close" aria-label={t.dismiss} onClick={() => onDismiss(id)}>
        <Icon name="no-alt" size={16} />
      </button>
    </div>
  );
}

/** Internal: rendered once by ClassicProvider. */
export function ToastRegion({ toasts, onDismiss, Action }) {
  const ref = useRef(null);
  // Re-enter the top layer so messages stay above a dialog that opened later.
  useEffect(() => {
    const el = ref.current;
    if (!el?.showPopover) return;
    if (el.matches(':popover-open')) el.hidePopover();
    if (toasts.length) el.showPopover();
  }, [toasts]);
  return (
    <>
      {/* The visual region is hidden while empty, so announcements need a live region of their own. */}
      <div className="cl-sr" role="status">
        {toasts.at(-1)?.text}
      </div>
      <div className="cl-toasts" popover="manual" ref={ref}>
        {toasts.map((toast) => (
          <Toast key={toast.id} toast={toast} onDismiss={onDismiss} Action={Action} />
        ))}
      </div>
    </>
  );
}
