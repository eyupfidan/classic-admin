import { cloneElement, useEffect, useRef, useState } from 'react';
import { cx } from '../lib/utils.js';
import { Floating } from './Floating.jsx';
import { Icon } from './Icon.jsx';

/** Internal: the menu surface shared by DropdownMenu and SplitButton. */
export function Menu({ open, onClose, anchor, items, label, placement = 'bottom-start' }) {
  const list = useRef(null);
  useEffect(() => {
    if (open) list.current?.querySelector('[role^="menuitem"]:not(:disabled)')?.focus();
  }, [open]);

  const close = (reason) => {
    onClose();
    if (reason !== 'outside') anchor.current?.querySelector('[aria-haspopup]')?.focus();
  };
  const onKeyDown = (e) => {
    const options = [...list.current.querySelectorAll('[role^="menuitem"]:not(:disabled)')];
    const at = options.indexOf(document.activeElement);
    const to = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: options.length - 1 }[e.key];
    if (e.key === 'Tab') onClose();
    else if (to !== undefined) {
      e.preventDefault();
      options[(to + options.length) % options.length]?.focus();
    } else if (e.key.length === 1 && e.key !== ' ') {
      const letter = e.key.toLocaleLowerCase();
      const next = [...options.slice(at + 1), ...options.slice(0, at + 1)];
      next.find((o) => o.textContent.trim().toLocaleLowerCase().startsWith(letter))?.focus();
    }
  };

  return (
    <Floating open={open} onClose={close} anchor={anchor} placement={placement} className="cl-menu">
      <div role="menu" aria-label={label} ref={list} onKeyDown={onKeyDown}>
        {items.map((item, i) =>
          item.type === 'separator' ? (
            <div key={i} role="separator" className="cl-menu-separator" />
          ) : (
            <button
              key={item.id ?? i}
              type="button"
              role={item.checked === undefined ? 'menuitem' : 'menuitemcheckbox'}
              aria-checked={item.checked}
              tabIndex={-1}
              disabled={item.disabled}
              className={cx('cl-menu-item', item.danger && 'is-danger')}
              onClick={() => {
                close();
                item.onSelect?.(item);
              }}
            >
              {item.checked !== undefined ? (
                <Icon name={item.checked ? 'yes' : 'marker'} size={16} style={item.checked ? undefined : { opacity: 0 }} />
              ) : (
                item.icon && <Icon name={item.icon} size={16} />
              )}
              <span>{item.label}</span>
              {item.shortcut && <span className="cl-menu-shortcut">{item.shortcut}</span>}
            </button>
          ),
        )}
      </div>
    </Floating>
  );
}

/**
 * A menu that opens from any button. Arrow keys, Home, End and first letters move the focus.
 * @param {ReactElement} props.trigger - A single button element
 * @param {{label, onSelect, icon, danger, checked, disabled, shortcut}[]} props.items - Entries; `{type: 'separator'}` draws a line
 * @param {string} [props.placement='bottom-start'] - Side and alignment
 * @param {string} [props.label] - Accessible name of the menu
 */
export function DropdownMenu({ trigger, items, placement, label, className }) {
  const [open, setOpen] = useState(false);
  const anchor = useRef(null);
  return (
    <span className={cx('cl-anchor', className)} ref={anchor}>
      {cloneElement(trigger, {
        'aria-haspopup': 'menu',
        'aria-expanded': open,
        onClick: (e) => {
          trigger.props.onClick?.(e);
          setOpen(!open);
        },
      })}
      <Menu open={open} onClose={() => setOpen(false)} anchor={anchor} items={items} label={label} placement={placement} />
    </span>
  );
}
