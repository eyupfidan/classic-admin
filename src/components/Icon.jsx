import { icons } from '../lib/icons.js';
import { cx } from '../lib/utils.js';

/**
 * A Dashicon. Decorative by default; pass `label` when the icon carries meaning on its own.
 * @param {string} props.name - Dashicons name without the prefix, e.g. `admin-home`
 * @param {number} [props.size=20] - Size in pixels
 * @param {string} [props.label] - Accessible name; omit for decorative icons
 */
export function Icon({ name, size = 20, label, className, style, ...rest }) {
  return (
    <span
      className={cx('cl-icon', className)}
      data-glyph={icons[name] ?? icons.marker}
      style={size === 20 ? style : { '--cl-icon-size': `${size}px`, ...style }}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
      {...rest}
    />
  );
}
