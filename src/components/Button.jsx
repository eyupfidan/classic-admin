import { useRef, useState } from 'react';
import { useStrings } from '../lib/hooks.js';
import { cx } from '../lib/utils.js';
import { Icon } from './Icon.jsx';
import { Menu } from './DropdownMenu.jsx';
import { Spinner } from './Spinner.jsx';

/**
 * The classic admin button. Renders a link when `href` is set.
 * @param {'secondary'|'primary'|'danger'|'link'|'link-danger'} [props.variant='secondary'] - Visual style
 * @param {'small'|'normal'|'large'|'hero'} [props.size='normal'] - Height and padding
 * @param {string} [props.icon] - Dashicon before the label; icon-only buttons need `aria-label`
 * @param {boolean} [props.pressed] - Turns the button into a toggle
 * @param {boolean} [props.busy] - Shows a spinner and blocks clicks
 * @param {string} [props.href] - Renders an `<a>` instead
 */
export function Button({
  variant = 'secondary',
  size = 'normal',
  icon,
  pressed,
  busy = false,
  disabled,
  href,
  type = 'button',
  className,
  children,
  ...rest
}) {
  const link = variant.startsWith('link');
  const props = {
    className: cx(
      link ? 'cl-link' : 'cl-button',
      variant === 'link-danger' && 'is-danger',
      !link && variant !== 'secondary' && `is-${variant}`,
      !link && size !== 'normal' && `is-${size}`,
      !link && !children && 'is-icon-only',
      className,
    ),
    'aria-pressed': pressed,
    'aria-busy': busy || undefined,
    ...rest,
  };
  const content = (
    <>
      {busy ? <Spinner size={16} label={null} /> : icon && <Icon name={icon} size={18} />}
      {children}
    </>
  );
  if (href && !disabled) return <a href={href} {...props}>{content}</a>;
  return (
    <button type={type} disabled={disabled || busy} {...props}>
      {content}
    </button>
  );
}

/**
 * Joins buttons into one segmented control.
 * @param {string} props.label - Accessible name of the group
 */
export function ButtonGroup({ label, className, children, ...rest }) {
  return (
    <div role="group" aria-label={label} className={cx('cl-button-group', className)} {...rest}>
      {children}
    </div>
  );
}

/**
 * A main action with less frequent alternatives behind an arrow.
 * @param {{label: string, onSelect: Function, icon?: string, danger?: boolean}[]} props.actions - Menu entries
 * @param {Function} props.onClick - Main action
 * @param {'secondary'|'primary'|'danger'} [props.variant='secondary'] - Visual style
 * @param {'small'|'normal'|'large'|'hero'} [props.size='normal'] - Height and padding
 * @param {string} [props.menuLabel] - Accessible name of the arrow
 */
export function SplitButton({ actions, children, variant = 'secondary', size, disabled, menuLabel, className, ...rest }) {
  const t = useStrings();
  const anchor = useRef(null);
  const [open, setOpen] = useState(false);
  return (
    <span className={cx('cl-button-group', className)} ref={anchor}>
      <Button variant={variant} size={size} disabled={disabled} {...rest}>
        {children}
      </Button>
      <Button
        variant={variant}
        size={size}
        disabled={disabled}
        icon="arrow-down"
        aria-label={menuLabel ?? t.moreActions}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      />
      <Menu open={open} onClose={() => setOpen(false)} anchor={anchor} items={actions} placement="bottom-end" />
    </span>
  );
}
