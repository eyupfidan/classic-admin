import { useStrings } from '../lib/hooks.js';
import { cx } from '../lib/utils.js';

/**
 * The gray disc with an orbiting dot.
 * @param {number} [props.size=20] - Diameter in pixels
 * @param {string|null} [props.label] - Announced text; `null` when a parent already announces it
 */
export function Spinner({ size = 20, label, className, ...rest }) {
  const t = useStrings();
  const text = label === undefined ? t.loading : label;
  return (
    <span
      className={cx('cl-spinner', className)}
      style={{ width: size, height: size }}
      {...(text ? { role: 'status', 'aria-label': text } : { 'aria-hidden': true })}
      {...rest}
    />
  );
}

/**
 * A square progress bar. Leave `value` out while the length is unknown.
 * @param {number} [props.value] - Current progress
 * @param {number} [props.max=100] - Value that means done
 * @param {string} props.label - Text above the bar
 * @param {boolean} [props.showValue=true] - Shows the percentage
 */
export function ProgressBar({ value, max = 100, label, showValue = true, className, ...rest }) {
  const t = useStrings();
  const known = value !== undefined && value !== null;
  const ratio = known ? Math.min(1, Math.max(0, value / max)) : 0;
  const percent = new Intl.NumberFormat(t.code, { style: 'percent' }).format(ratio);
  return (
    <div className={cx('cl-progress', className)} {...rest}>
      <div className="cl-progress-head">
        <span>{label}</span>
        {known && showValue && <span>{percent}</span>}
      </div>
      <div
        className="cl-progress-track"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={known ? value : undefined}
      >
        <div className={cx('cl-progress-fill', !known && 'is-unknown')} style={known ? { width: `${ratio * 100}%` } : undefined} />
      </div>
    </div>
  );
}

/**
 * Placeholder lines while content loads.
 * @param {number} [props.lines=3] - Number of text lines
 * @param {boolean} [props.media] - Adds an image placeholder
 */
export function Skeleton({ lines = 3, media, className, ...rest }) {
  return (
    <div className={cx('cl-skeleton', className)} aria-hidden="true" {...rest}>
      {media && <div className="cl-skeleton-media" />}
      <div className="cl-skeleton-lines">
        {Array.from({ length: lines }, (_, i) => (
          <div key={i} style={{ width: i === lines - 1 && lines > 1 ? '60%' : '100%' }} />
        ))}
      </div>
    </div>
  );
}
