import { useContext, useId, useRef, useState } from 'react';
import { ShellContext } from '../lib/context.js';
import { useStrings } from '../lib/hooks.js';
import { cx } from '../lib/utils.js';
import { CountBubble } from './Badge.jsx';
import { Floating } from './Floating.jsx';
import { Icon } from './Icon.jsx';

function MenuGroup({ item, current, collapsed, onSelect }) {
  const t = useStrings();
  const ref = useRef(null);
  const subId = useId();
  const [flyout, setFlyout] = useState(false);
  const children = item.children ?? [];
  const active = item.id === current || children.some((child) => child.id === current);
  const inline = active && !collapsed && children.length > 0;
  const canFly = !inline && (children.length > 0 || collapsed);

  const go = (id) => {
    setFlyout(false);
    onSelect(id);
  };
  const submenu = (
    <ul className="cl-nav-sub" id={subId} aria-label={t.submenuOf(item.label)}>
      {!inline && <li className="cl-nav-sub-title" aria-hidden="true">{item.label}</li>}
      {children.map((child) => (
        <li key={child.id}>
          <button type="button" aria-current={child.id === current ? 'page' : undefined} onClick={() => go(child.id)}>
            {child.label}
            <CountBubble count={child.count} />
          </button>
        </li>
      ))}
    </ul>
  );

  return (
    <li
      ref={ref}
      className={cx('cl-nav-group', active && 'is-current')}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setFlyout(true)}
      onPointerLeave={() => setFlyout(false)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setFlyout(false)}
      onKeyDown={(e) => {
        if (e.key === (t.dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight') && canFly && children.length) {
          e.preventDefault();
          setFlyout(true);
          requestAnimationFrame(() => ref.current?.querySelector('.cl-nav-sub button')?.focus());
        }
        if (e.key === 'Escape' && flyout) {
          setFlyout(false);
          ref.current.querySelector('button').focus();
        }
      }}
    >
      <button
        type="button"
        className="cl-nav-item"
        aria-label={collapsed ? item.label : undefined}
        aria-current={item.id === current ? 'page' : undefined}
        aria-expanded={canFly && children.length ? flyout : undefined}
        onClick={() => go(item.id)}
      >
        <Icon name={item.icon ?? 'admin-generic'} />
        <span className="cl-nav-label">{item.label}</span>
        <CountBubble count={item.count} />
      </button>
      {inline && submenu}
      {canFly && (
        <Floating open={flyout} passive anchor={ref} placement="right-start" offset={0} className="cl-nav-flyout">
          {submenu}
        </Floating>
      )}
    </li>
  );
}

/**
 * The dark side menu. The active group shows its submenu inline, the others open it on hover
 * or with the right arrow key.
 * @param {{id, label, icon, count, children}[]} props.items - Entries; `{type: 'separator'}` adds a gap
 * @param {string} props.current - Id of the active entry or child
 * @param {(id: string) => void} props.onNavigate - Receives the clicked id
 * @param {boolean} [props.collapsible=true] - Shows "Collapse menu"
 * @param {string} [props.label] - Accessible name
 */
export function AdminMenu({ items, current, onNavigate, collapsible = true, label, className, ...rest }) {
  const t = useStrings();
  const shell = useContext(ShellContext);
  const collapsed = Boolean(shell?.collapsed);
  const select = (id) => {
    shell?.setOpen(false);
    onNavigate?.(id);
  };
  return (
    <nav className={cx('cl-nav', className)} aria-label={label ?? t.mainMenu} {...rest}>
      <ul>
        {items.map((item, i) =>
          item.type === 'separator' ? (
            <li key={`separator-${i}`} className="cl-nav-gap" role="separator" />
          ) : (
            <MenuGroup key={item.id} item={item} current={current} collapsed={collapsed} onSelect={select} />
          ),
        )}
        {shell && collapsible && (
          <li>
            <button
              type="button"
              className="cl-nav-item cl-nav-collapse"
              aria-label={collapsed ? t.expandMenu : undefined}
              onClick={() => shell.setCollapsed(!collapsed)}
            >
              <Icon name="admin-collapse" />
              <span className="cl-nav-label">{t.collapseMenu}</span>
            </button>
          </li>
        )}
      </ul>
    </nav>
  );
}
