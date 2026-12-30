import { useState } from 'react';
import { useStrings } from '../lib/hooks.js';
import { cx } from '../lib/utils.js';
import { Icon } from './Icon.jsx';

/**
 * A message with a colored edge at the top of the content.
 * @param {'info'|'success'|'warning'|'error'} [props.type='info'] - Meaning
 * @param {string} [props.title] - Larger first line
 * @param {boolean} [props.alt] - Tinted background instead of white
 * @param {boolean} [props.dismissible] - Shows a close button
 * @param {Function} [props.onDismiss] - Called after closing
 * @param {ReactNode} [props.actions] - Buttons under the text
 */
export function Notice({ type = 'info', title, alt, dismissible, onDismiss, actions, className, children, ...rest }) {
  const t = useStrings();
  const [gone, setGone] = useState(false);
  if (gone) return null;
  return (
    <div
      role={type === 'error' ? 'alert' : 'status'}
      className={cx('cl-notice', `is-${type}`, alt && 'is-alt', dismissible && 'is-dismissible', className)}
      {...rest}
    >
      {title && <p className="cl-notice-title">{title}</p>}
      <div>{children}</div>
      {actions && <div className="cl-notice-actions">{actions}</div>}
      {dismissible && (
        <button
          type="button"
          className="cl-notice-dismiss"
          aria-label={t.dismiss}
          onClick={() => {
            setGone(true);
            onDismiss?.();
          }}
        >
          <Icon name="dismiss" size={16} />
        </button>
      )}
    </div>
  );
}

/**
 * What to show when a list has nothing in it.
 * @param {string} [props.icon='welcome-write-blog'] - Dashicon
 * @param {string} props.title - What is missing
 * @param {ReactNode} [props.action] - Button for the next step
 */
export function EmptyState({ icon = 'welcome-write-blog', title, action, className, children, ...rest }) {
  return (
    <div className={cx('cl-empty', className)} {...rest}>
      <Icon name={icon} size={48} />
      <h2>{title}</h2>
      {children && <p>{children}</p>}
      {action}
    </div>
  );
}
