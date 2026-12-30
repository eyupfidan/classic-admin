import { useEffect, useRef, useState } from 'react';
import { useStrings } from '../lib/hooks.js';
import { cx } from '../lib/utils.js';
import { Button } from './Button.jsx';
import { Icon } from './Icon.jsx';

const DEVICES = [
  ['desktop', 'desktop'],
  ['tablet', 'tablet'],
  ['mobile', 'smartphone'],
];

/**
 * Settings on the left, a live preview on the right. It covers the whole window.
 * Keep the values yourself: the forms change them, the preview shows them, `onPublish` saves them.
 * @param {string} props.title - What is being changed, e.g. the site name
 * @param {{id, title, description, content}[]} props.sections - Groups of settings
 * @param {ReactNode} props.preview - The preview, e.g. your page or an `<iframe>`
 * @param {Function} props.onPublish - Saves the changes
 * @param {Function} props.onClose - Leaves the screen
 * @param {boolean} [props.changed] - Whether there is something to publish
 * @param {boolean} [props.busy] - Shows progress on the button
 * @param {string} [props.publishLabel] - Text of the main button
 * @param {string} [props.defaultSection] - Section that is open at first
 */
export function Customizer({ title, sections, preview, onPublish, onClose, changed, busy, publishLabel, defaultSection = null, className, ...rest }) {
  const t = useStrings();
  const [current, setCurrent] = useState(defaultSection);
  const [device, setDevice] = useState('desktop');
  const [collapsed, setCollapsed] = useState(false);
  const panel = useRef(null);
  const moved = useRef(false);
  const section = sections.find((s) => s.id === current);
  const go = (id) => {
    moved.current = id ?? current;
    setCurrent(id);
  };
  useEffect(() => {
    if (!moved.current) return;
    const id = moved.current;
    moved.current = false;
    // Into a section: its back button. Back in the list: the section that was open.
    (panel.current.querySelector('.cl-customizer-back') ?? panel.current.querySelector(`[data-section="${CSS.escape(id)}"]`))?.focus();
  }, [current]);

  return (
    <div className={cx('cl-customizer', collapsed && 'is-collapsed', className)} {...rest}>
      <div className="cl-customizer-side" ref={panel}>
        <header>
          <button type="button" className="cl-modal-close" aria-label={t.close} onClick={() => onClose()}>
            <Icon name="no-alt" />
          </button>
          <Button variant="primary" busy={busy} disabled={!changed} onClick={() => onPublish()}>
            {changed || busy ? (publishLabel ?? t.publish) : t.statuses.published}
          </Button>
        </header>
        <div className="cl-customizer-controls">
          {section ? (
            <>
              <div className="cl-customizer-title">
                <button type="button" className="cl-customizer-back" aria-label={t.back} onClick={() => go(null)}>
                  <Icon name="arrow-left-alt2" />
                </button>
                <div>
                  <span>{t.customizing}</span>
                  <h2>{section.title}</h2>
                </div>
              </div>
              <div className="cl-customizer-section">
                {section.description && <p className="cl-help">{section.description}</p>}
                {section.content}
              </div>
            </>
          ) : (
            <>
              <div className="cl-customizer-title">
                <div>
                  <span>{t.customizing}</span>
                  <h2>{title}</h2>
                </div>
              </div>
              <ul>
                {sections.map((s) => (
                  <li key={s.id}>
                    <button type="button" data-section={s.id} onClick={() => go(s.id)}>
                      {s.title}
                      <Icon name="arrow-right-alt2" />
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
        <footer>
          <button type="button" className="cl-customizer-collapse" aria-expanded={!collapsed} onClick={() => setCollapsed(!collapsed)}>
            <Icon name="admin-collapse" />
            <span>{collapsed ? t.showControls : t.hideControls}</span>
          </button>
          <div role="group" aria-label={t.preview}>
            {DEVICES.map(([name, icon]) => (
              <button key={name} type="button" aria-pressed={device === name} title={t.devices[name]} aria-label={t.devices[name]} onClick={() => setDevice(name)}>
                <Icon name={icon} />
              </button>
            ))}
          </div>
        </footer>
      </div>
      <div className={cx('cl-customizer-preview', `is-${device}`)}>
        <div>{preview}</div>
      </div>
    </div>
  );
}
