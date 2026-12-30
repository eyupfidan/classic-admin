import { useEffect, useId, useRef, useState } from 'react';
import { useControlled } from '../lib/hooks.js';
import { cx } from '../lib/utils.js';
import { Icon } from './Icon.jsx';

/**
 * The page title with its small action buttons.
 * @param {string} props.title - Heading
 * @param {ReactNode} [props.actions] - Buttons right after the title
 * @param {ReactNode} [props.children] - Content at the far end
 */
export function PageHeader({ title, actions, className, children, ...rest }) {
  return (
    <div className={cx('cl-page-header', className)} {...rest}>
      <h1>{title}</h1>
      {actions}
      {children && <div className="cl-page-header-end">{children}</div>}
    </div>
  );
}

/**
 * The "Screen Options" and "Help" tabs that hang from the toolbar.
 * @param {{label: string, content: ReactNode}[]} props.tabs - Tab text and panel content
 */
export function ScreenMeta({ tabs, className, ...rest }) {
  const [open, setOpen] = useState(-1);
  const ref = useRef(null);
  const id = useId();
  useEffect(() => {
    if (open < 0) return undefined;
    const outside = (e) => !ref.current?.contains(e.target) && setOpen(-1);
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [open]);
  return (
    <div
      ref={ref}
      className={cx('cl-screen-meta', className)}
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || open < 0) return;
        ref.current.querySelectorAll('.cl-screen-tab')[open].focus();
        setOpen(-1);
      }}
      {...rest}
    >
      {tabs.map((tab, i) => (
        <button
          key={tab.label}
          type="button"
          className="cl-screen-tab"
          aria-expanded={open === i}
          aria-controls={open === i ? id : undefined}
          onClick={() => setOpen(open === i ? -1 : i)}
        >
          {tab.label}
          <Icon name={open === i ? 'arrow-up' : 'arrow-down'} size={18} />
        </button>
      ))}
      {open >= 0 && (
        <div className="cl-screen-panel" id={id} role="region" aria-label={tabs[open].label}>
          {tabs[open].content}
        </div>
      )}
    </div>
  );
}

/**
 * The white box with a title bar that folds, used for everything around the editor.
 * @param {string} props.title - Title bar text
 * @param {ReactNode} [props.footer] - Gray action bar at the bottom
 * @param {boolean} [props.defaultOpen=true] - Initial state
 * @param {boolean} [props.open] - Controls the state from outside
 * @param {(open: boolean) => void} [props.onToggle] - Called when it folds or unfolds
 * @param {ReactNode} [props.tools] - Small buttons in the title bar
 * @param {object} [props.headerProps] - Attributes for the title bar
 */
export function PostBox({ title, footer, open, defaultOpen = true, onToggle, tools, headerProps, className, children, ...rest }) {
  const [shown, setShown] = useControlled(open, defaultOpen, onToggle);
  const id = useId();
  return (
    <section className={cx('cl-postbox', className)} aria-labelledby={`${id}-title`} {...rest}>
      <div className={cx('cl-postbox-title', tools && 'has-tools')} {...headerProps}>
        <h2>
          <button type="button" id={`${id}-title`} aria-expanded={shown} aria-controls={id} onClick={() => setShown(!shown)}>
            {title}
            <Icon name={shown ? 'arrow-up' : 'arrow-down'} size={18} />
          </button>
        </h2>
        {tools && <div className="cl-postbox-tools">{tools}</div>}
      </div>
      <div id={id} hidden={!shown}>
        <div className="cl-postbox-inside">{children}</div>
        {footer && <div className="cl-postbox-footer">{footer}</div>}
      </div>
    </section>
  );
}

/**
 * A plain white box with an optional heading.
 * @param {string} [props.title] - Heading
 */
export function Card({ title, className, children, ...rest }) {
  return (
    <section className={cx('cl-card', className)} {...rest}>
      {title && <h2>{title}</h2>}
      {children}
    </section>
  );
}

/**
 * Lays boxes out in as many equal columns as fit.
 * @param {number} [props.min=330] - Narrowest column in pixels
 */
export function CardGrid({ min = 330, className, style, children, ...rest }) {
  return (
    <div className={cx('cl-card-grid', className)} style={{ '--cl-min': `${min}px`, ...style }} {...rest}>
      {children}
    </div>
  );
}

/**
 * The edit screen layout: a wide column and a 280px sidebar that drops below on small screens.
 * @param {ReactNode} props.sidebar - Boxes in the side column
 */
export function EditorLayout({ sidebar, className, children, ...rest }) {
  return (
    <div className={cx('cl-editor-layout', className)} {...rest}>
      <div className="cl-editor-column">{children}</div>
      <aside className="cl-editor-column">{sidebar}</aside>
    </div>
  );
}

/**
 * The large greeting box at the top of the dashboard.
 * @param {string} props.title - Greeting
 * @param {string} [props.text] - One line under the greeting
 * @param {Function} [props.onDismiss] - Shows the dismiss button
 * @param {string} [props.dismissLabel] - Text of the dismiss button
 * @param {ReactNode} [props.children] - Columns under the greeting
 */
export function WelcomePanel({ title, text, onDismiss, dismissLabel, className, children, ...rest }) {
  return (
    <section className={cx('cl-welcome', className)} {...rest}>
      <header>
        <h2>{title}</h2>
        {text && <p>{text}</p>}
        {onDismiss && (
          <button type="button" className="cl-welcome-dismiss" onClick={onDismiss}>
            <Icon name="dismiss" size={16} /> {dismissLabel}
          </button>
        )}
      </header>
      {children && <div className="cl-welcome-columns">{children}</div>}
    </section>
  );
}
