import { useStrings } from '../lib/hooks.js';
import { cx, initials } from '../lib/utils.js';

/**
 * A small status label.
 * @param {'neutral'|'info'|'success'|'warning'|'error'} [props.type='neutral'] - Meaning
 */
export function Badge({ type = 'neutral', className, children, ...rest }) {
  return (
    <span className={cx('cl-badge', `is-${type}`, className)} {...rest}>
      {children}
    </span>
  );
}

/**
 * The round update counter used in menus. Renders nothing at zero.
 * @param {number} props.count - Number of pending items
 * @param {string} [props.label] - Accessible text, defaults to "N pending"
 */
export function CountBubble({ count, label, className, ...rest }) {
  const t = useStrings();
  if (!count) return null;
  return (
    <span className={cx('cl-count', className)} {...rest}>
      <span aria-hidden="true">{count > 99 ? '99+' : count}</span>
      <span className="cl-sr">{label ?? t.pending(count)}</span>
    </span>
  );
}

/**
 * A square user picture that falls back to initials.
 * @param {string} props.name - Person's name
 * @param {string} [props.src] - Image address
 * @param {number} [props.size=32] - Edge length in pixels
 */
export function Avatar({ name, src, size = 32, className, ...rest }) {
  const t = useStrings();
  const style = { width: size, height: size, fontSize: Math.round(size * 0.42) };
  if (src) return <img className={cx('cl-avatar', className)} src={src} alt={name} style={style} {...rest} />;
  return (
    <span className={cx('cl-avatar', className)} role="img" aria-label={name} style={style} {...rest}>
      {initials(name, t.code)}
    </span>
  );
}

/** A keyboard key. */
export function Kbd({ className, children, ...rest }) {
  return (
    <kbd className={cx('cl-kbd', className)} {...rest}>
      {children}
    </kbd>
  );
}
