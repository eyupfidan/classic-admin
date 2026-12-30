import { useId, useRef } from 'react';
import { useControlled, useStrings } from '../lib/hooks.js';
import { cx } from '../lib/utils.js';
import { CountBubble } from './Badge.jsx';

/**
 * Folder tabs. `variant="box"` is the small version from the category box.
 * @param {{id, label, count, content, disabled}[]} props.tabs - Tabs and their panels
 * @param {string} [props.value] - Active tab id
 * @param {(id: string) => void} [props.onChange] - Receives the new id
 * @param {'page'|'box'} [props.variant='page'] - Page-level or in-box size
 * @param {string} [props.label] - Accessible name
 * @param {string} [props.defaultValue] - Initial tab when uncontrolled
 */
export function Tabs({ tabs, value, defaultValue, onChange, variant = 'page', label, className, ...rest }) {
  const t = useStrings();
  const id = useId();
  const list = useRef(null);
  const [active, setActive] = useControlled(value, defaultValue ?? tabs[0]?.id, onChange);
  const current = tabs.find((tab) => tab.id === active) ?? tabs[0];
  const onKeyDown = (e) => {
    const usable = tabs.filter((tab) => !tab.disabled);
    const at = usable.indexOf(current);
    const flip = t.dir === 'rtl' ? -1 : 1;
    const to = { ArrowRight: at + flip, ArrowLeft: at - flip, Home: 0, End: usable.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const next = usable[(to + usable.length) % usable.length];
    setActive(next.id);
    list.current.querySelector(`[data-tab="${CSS.escape(next.id)}"]`)?.focus();
  };
  return (
    <div className={cx('cl-tabs', `is-${variant}`, className)} {...rest}>
      <div role="tablist" aria-label={label} ref={list} onKeyDown={onKeyDown}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`${id}-${tab.id}`}
            data-tab={tab.id}
            aria-selected={tab === current}
            aria-controls={tab === current ? `${id}-panel` : undefined}
            tabIndex={tab === current ? 0 : -1}
            disabled={tab.disabled}
            onClick={() => setActive(tab.id)}
          >
            {tab.label}
            <CountBubble count={tab.count} />
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-${current?.id}`} className="cl-tab-panel">
        {current?.content}
      </div>
    </div>
  );
}
