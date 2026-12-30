import { Fragment, useEffect, useId, useState } from 'react';
import { useControlled, useStrings } from '../lib/hooks.js';
import { clamp, cx, fold } from '../lib/utils.js';
import { Button } from './Button.jsx';
import { Icon } from './Icon.jsx';
import { Modal } from './Modal.jsx';

/**
 * The "All (3) | Published (1) | Draft (2)" row above lists.
 * @param {{id, label, count}[]} props.items - Filters
 * @param {string} [props.value] - Active filter id
 * @param {(id: string) => void} [props.onChange] - Receives the clicked id
 * @param {string} [props.defaultValue] - Initial filter when uncontrolled
 * @param {string} [props.label] - Accessible name
 */
export function FilterLinks({ items, value, defaultValue, onChange, label, className, ...rest }) {
  const [active, setActive] = useControlled(value, defaultValue ?? items[0]?.id, onChange);
  return (
    <ul className={cx('cl-filters', className)} aria-label={label} {...rest}>
      {items.map((item) => (
        <li key={item.id}>
          <button type="button" aria-current={item.id === active ? 'true' : undefined} onClick={() => setActive(item.id)}>
            {item.label}
            {item.count !== undefined && <span className="cl-filter-count"> ({item.count})</span>}
          </button>
        </li>
      ))}
    </ul>
  );
}

/**
 * First, previous, page field, next, last.
 * @param {number} props.page - Current page, starting at 1
 * @param {number} props.pages - Number of pages
 * @param {(page: number) => void} props.onChange - Receives the new page
 * @param {number} [props.total] - Item count shown before the buttons
 */
export function Pagination({ page, pages, onChange, total, className, ...rest }) {
  const t = useStrings();
  const [draft, setDraft] = useState(null);
  const go = (n) => {
    setDraft(null);
    const next = clamp(n || page, 1, pages);
    if (next !== page) onChange(next);
  };
  return (
    <nav className={cx('cl-pagination', className)} aria-label={t.pagination} {...rest}>
      {total !== undefined && <span className="cl-pagination-total">{t.items(total)}</span>}
      {pages > 1 && (
        <>
          <Button aria-label={t.firstPage} disabled={page <= 1} onClick={() => go(1)}>
            «
          </Button>
          <Button aria-label={t.previousPage} disabled={page <= 1} onClick={() => go(page - 1)}>
            ‹
          </Button>
          <span className="cl-pagination-page">
            <input
              type="text"
              inputMode="numeric"
              className="cl-input"
              aria-label={t.currentPage}
              size={String(pages).length}
              value={draft ?? page}
              onChange={(e) => setDraft(e.target.value.replace(/\D/g, ''))}
              onBlur={() => draft !== null && go(Number(draft))}
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), go(Number(draft)))}
            />{' '}
            {t.ofPages(pages)}
          </span>
          <Button aria-label={t.nextPage} disabled={page >= pages} onClick={() => go(page + 1)}>
            ›
          </Button>
          <Button aria-label={t.lastPage} disabled={page >= pages} onClick={() => go(pages)}>
            »
          </Button>
        </>
      )}
    </nav>
  );
}

/**
 * The path to the current page.
 * @param {{label, href, onClick}[]} props.items - Steps; the last one is the current page
 */
export function Breadcrumbs({ items, className, ...rest }) {
  const t = useStrings();
  return (
    <nav className={cx('cl-breadcrumbs', className)} aria-label={t.breadcrumbs} {...rest}>
      <ol>
        {items.map((item, i) => (
          <li key={item.label}>
            {i === items.length - 1 ? (
              <span aria-current="page">{item.label}</span>
            ) : (
              <Button variant="link" href={item.href} onClick={item.onClick}>
                {item.label}
              </Button>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/**
 * Progress through a multi-step setup. Finished steps can be revisited when `onChange` is set.
 * @param {(string|{label, text})[]} props.steps - Step names
 * @param {number} props.current - Index of the active step
 * @param {(index: number) => void} [props.onChange] - Makes finished steps clickable
 */
export function Stepper({ steps, current, onChange, className, ...rest }) {
  const t = useStrings();
  return (
    <ol className={cx('cl-stepper', className)} aria-label={t.steps} {...rest}>
      {steps.map((step, i) => {
        const { label, text } = typeof step === 'object' ? step : { label: step };
        const done = i < current;
        const content = (
          <>
            <span className="cl-step-mark" aria-hidden="true">
              {done ? <Icon name="yes" size={18} /> : i + 1}
            </span>
            <span>
              {label}
              {done && <span className="cl-sr"> ({t.stepDone})</span>}
              {text && <small>{text}</small>}
            </span>
          </>
        );
        return (
          <li key={label} className={cx(done && 'is-done', i === current && 'is-current')} aria-current={i === current ? 'step' : undefined}>
            {done && onChange ? (
              <button type="button" onClick={() => onChange(i)}>
                {content}
              </button>
            ) : (
              <div>{content}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
}

/**
 * Stacked sections that fold, like the panels of the menu editor.
 * @param {{id, title, content}[]} props.items - Sections
 * @param {string[]} [props.value] - Ids of the open sections
 * @param {(ids: string[]) => void} [props.onChange] - Receives the open ids
 * @param {boolean} [props.multiple] - Allows several open sections
 * @param {string[]} [props.defaultValue=[]] - Initially open sections
 */
export function Accordion({ items, value, defaultValue = [], onChange, multiple, className, ...rest }) {
  const base = useId();
  const [open, setOpen] = useControlled(value, defaultValue, onChange);
  const toggle = (id) => {
    if (open.includes(id)) setOpen(open.filter((o) => o !== id));
    else setOpen(multiple ? [...open, id] : [id]);
  };
  return (
    <div className={cx('cl-accordion', className)} {...rest}>
      {items.map((item) => {
        const shown = open.includes(item.id);
        return (
          <Fragment key={item.id}>
            <h3>
              <button type="button" id={`${base}-${item.id}-t`} aria-expanded={shown} aria-controls={`${base}-${item.id}`} onClick={() => toggle(item.id)}>
                {item.title}
                <Icon name={shown ? 'arrow-up' : 'arrow-down'} />
              </button>
            </h3>
            <div id={`${base}-${item.id}`} role="region" aria-labelledby={`${base}-${item.id}-t`} hidden={!shown}>
              {item.content}
            </div>
          </Fragment>
        );
      })}
    </div>
  );
}

/**
 * Search box for every action in the app. Pair it with your own Ctrl+K handler or set `hotkey`.
 * @param {{id, label, icon, group, hint, onSelect}[]} props.commands - Everything that can be run
 * @param {boolean} props.open - Whether it is shown
 * @param {(open: boolean) => void} props.onOpenChange - Called when it opens or closes
 * @param {boolean} [props.hotkey=true] - Opens with Ctrl+K or ⌘K
 * @param {string} [props.placeholder] - Hint inside the search field
 */
export function CommandPalette({ commands, open, onOpenChange, hotkey = true, placeholder }) {
  const t = useStrings();
  const id = useId();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const words = fold(query, t.code).split(' ').filter(Boolean);
  const found = commands.filter((c) => {
    const text = fold(`${c.group ?? ''} ${c.label}`, t.code);
    return words.every((word) => text.includes(word));
  });

  useEffect(() => {
    if (!hotkey) return undefined;
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [hotkey, open, onOpenChange]);
  useEffect(() => {
    if (open) return;
    setQuery('');
    setActive(0);
  }, [open]);

  const run = (command) => {
    if (!command) return;
    onOpenChange(false);
    command.onSelect?.(command);
  };
  const onKeyDown = (e) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (step && found.length) {
      e.preventDefault();
      setActive((active + step + found.length) % found.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      run(found[active]);
    }
  };

  return (
    <Modal open={open} onClose={() => onOpenChange(false)} title={t.commandPalette} size="small" className="cl-command">
      <input
        type="text"
        className="cl-input"
        role="combobox"
        data-autofocus
        autoComplete="off"
        aria-label={t.commandPalette}
        aria-expanded="true"
        aria-controls={id}
        aria-activedescendant={found[active] ? `${id}-${active}` : undefined}
        placeholder={placeholder ?? t.commandPlaceholder}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setActive(0);
        }}
        onKeyDown={onKeyDown}
      />
      <ul role="listbox" id={id} aria-label={t.commandPalette}>
        {found.map((command, i) => (
          <Fragment key={command.id}>
            {command.group && command.group !== found[i - 1]?.group && (
              <li role="presentation" className="cl-command-group">
                {command.group}
              </li>
            )}
            <li
              id={`${id}-${i}`}
              role="option"
              aria-selected={i === active}
              ref={(el) => {
                if (el && i === active) el.scrollIntoView?.({ block: 'nearest' });
              }}
              onPointerMove={() => i !== active && setActive(i)}
              onClick={() => run(command)}
            >
              <Icon name={command.icon ?? 'arrow-right-alt2'} size={18} />
              <span>{command.label}</span>
              {command.hint && <span className="cl-muted">{command.hint}</span>}
            </li>
          </Fragment>
        ))}
      </ul>
      {!found.length && <p className="cl-listbox-empty">{t.noMatches}</p>}
    </Modal>
  );
}
