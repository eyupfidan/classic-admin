import { useEffect, useMemo, useState } from 'react';
import { ShellContext } from '../lib/context.js';
import { useControlled, useStrings } from '../lib/hooks.js';
import { cx } from '../lib/utils.js';

/**
 * The page frame: toolbar on top, dark menu on the side, content next to it.
 * Below 850px the menu becomes a drawer that the toolbar's menu button opens.
 * @param {ReactNode} props.bar - An `AdminBar`
 * @param {ReactNode} props.menu - An `AdminMenu`
 * @param {ReactNode} [props.footer] - Small print under the content
 * @param {boolean} [props.collapsed] - Controls the narrow, icon-only menu
 * @param {(collapsed: boolean) => void} [props.onCollapse] - Called when the menu is collapsed or expanded
 * @param {boolean} [props.defaultCollapsed=false] - Initial state of the menu
 */
export function AdminShell({ bar, menu, footer, collapsed, defaultCollapsed = false, onCollapse, className, children, ...rest }) {
  const t = useStrings();
  const [narrow, setNarrow] = useControlled(collapsed, defaultCollapsed, onCollapse);
  const [open, setOpen] = useState(false);
  const context = useMemo(() => ({ collapsed: narrow, setCollapsed: setNarrow, open, setOpen }), [narrow, setNarrow, open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <ShellContext value={context}>
      <div className={cx('cl-shell', narrow && 'is-collapsed', open && 'is-open', className)} {...rest}>
        {bar}
        {menu}
        {open && <button type="button" className="cl-shade" aria-label={t.closeMenu} onClick={() => setOpen(false)} />}
        <main className="cl-main">
          {children}
          {footer && <footer className="cl-footer">{footer}</footer>}
        </main>
      </div>
    </ShellContext>
  );
}
