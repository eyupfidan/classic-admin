import { useContext } from 'react';
import { ShellContext } from '../lib/context.js';
import { useStrings } from '../lib/hooks.js';
import { cx } from '../lib/utils.js';
import { Avatar } from './Badge.jsx';
import { Icon } from './Icon.jsx';

/**
 * The dark toolbar at the top. Fill it with `AdminBarItem`s.
 * @param {ReactNode} props.children - Items at the start
 * @param {ReactNode} [props.end] - Items at the end, e.g. the profile
 */
export function AdminBar({ end, className, children, ...rest }) {
  const t = useStrings();
  const shell = useContext(ShellContext);
  return (
    <header className={cx('cl-bar', className)} aria-label={t.toolbar} {...rest}>
      {shell && (
        <button
          type="button"
          className="cl-bar-item cl-bar-toggle"
          aria-label={t.toggleMenu}
          aria-expanded={shell.open}
          onClick={() => shell.setOpen(!shell.open)}
        >
          <Icon name="menu" />
        </button>
      )}
      {children}
      {end && <div className="cl-bar-end">{end}</div>}
    </header>
  );
}

/**
 * One toolbar entry. Extra props reach the button, so it also works as a `DropdownMenu` trigger.
 * @param {string} [props.icon] - Dashicon
 * @param {number} [props.count] - Number next to the icon
 * @param {{name: string, src?: string}} [props.avatar] - User picture after the label
 * @param {boolean} [props.compact] - Hides the label on small screens
 * @param {string} [props.href] - Renders a link
 */
export function AdminBarItem({ icon, count, avatar, compact, href, className, children, ...rest }) {
  const Tag = href ? 'a' : 'button';
  return (
    <Tag {...(href ? { href } : { type: 'button' })} className={cx('cl-bar-item', compact && 'is-compact', className)} {...rest}>
      {icon && <Icon name={icon} />}
      {children && <span className="cl-bar-label">{children}</span>}
      {count > 0 && <span className="cl-bar-count">{count}</span>}
      {avatar && <Avatar name={avatar.name} src={avatar.src} size={20} aria-hidden="true" />}
    </Tag>
  );
}
