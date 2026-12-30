import { useId, useMemo, useRef, useState } from 'react';
import { useControlled, useField, useStrings } from '../lib/hooks.js';
import { cx, fold, uniq } from '../lib/utils.js';
import { Button } from './Button.jsx';
import { Floating } from './Floating.jsx';
import { Icon } from './Icon.jsx';

const normalize = (options) => options.map((o) => (typeof o === 'object' ? { label: o.value, ...o } : { value: o, label: o }));

/** Internal: keyboard and ARIA wiring for a text field with a suggestion list. */
function useListbox({ options, open, setOpen, onPick }) {
  const id = useId();
  const [active, setActive] = useState(-1);
  const at = active < options.length ? active : -1;
  const move = (to) => {
    setOpen(true);
    setActive(options.length ? (to + options.length) % options.length : -1);
  };
  return {
    id,
    active: at,
    setActive,
    inputProps: {
      role: 'combobox',
      autoComplete: 'off',
      'aria-autocomplete': 'list',
      'aria-expanded': open,
      'aria-controls': open ? id : undefined,
      'aria-activedescendant': open && at >= 0 ? `${id}-${at}` : undefined,
    },
    onKeyDown(e) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        move(open ? at + 1 : 0);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        move(open && at >= 0 ? at - 1 : options.length - 1);
      } else if (e.key === 'Enter' && open && at >= 0) {
        e.preventDefault();
        onPick(options[at]);
        return true;
      }
      return false;
    },
  };
}

function Suggestions({ list, options, open, onClose, anchor, onPick, selected, empty }) {
  return (
    <Floating open={open} onClose={onClose} anchor={anchor} matchWidth offset={2} className="cl-listbox">
      <ul role="listbox" id={list.id}>
        {options.map((option, i) => (
          <li
            key={option.value}
            id={`${list.id}-${i}`}
            role="option"
            aria-selected={option.value === selected}
            className={cx(i === list.active && 'is-active')}
            ref={(el) => {
              if (el && i === list.active) el.scrollIntoView?.({ block: 'nearest' });
            }}
            onPointerMove={() => i !== list.active && list.setActive(i)}
            // Keep the focus in the text field.
            onPointerDown={(e) => e.preventDefault()}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onPick(option)}
          >
            {option.label}
            {option.hint && <span className="cl-muted">{option.hint}</span>}
          </li>
        ))}
      </ul>
      {!options.length && <p className="cl-listbox-empty">{empty}</p>}
    </Floating>
  );
}

/**
 * A select you can type in. Matching ignores case and accents.
 * @param {(string|{value, label, hint})[]} props.options - Choices
 * @param {string|null} [props.value] - Selected value
 * @param {(value: string|null) => void} [props.onChange] - Receives the value, or `null` when cleared
 * @param {string} [props.placeholder] - Text while empty
 * @param {string|null} [props.defaultValue=null] - Initial value when uncontrolled
 */
export function Combobox({ options, value, defaultValue = null, onChange, placeholder, disabled, className, ...rest }) {
  const t = useStrings();
  const anchor = useRef(null);
  const [selected, setSelected] = useControlled(value, defaultValue, onChange);
  const [query, setQuery] = useState(null);
  const [open, setOpen] = useState(false);
  const all = useMemo(() => normalize(options), [options]);
  const shown = query ? all.filter((o) => fold(o.label, t.code).includes(fold(query, t.code))) : all;
  const label = all.find((o) => o.value === selected)?.label ?? '';
  const close = () => {
    setOpen(false);
    setQuery(null);
  };
  const pick = (option) => {
    setSelected(option.value);
    close();
  };
  const list = useListbox({ options: shown, open, setOpen, onPick: pick });
  return (
    <span className={cx('cl-combobox', className)} ref={anchor}>
      <input
        type="text"
        className="cl-input"
        placeholder={placeholder}
        disabled={disabled}
        value={query ?? label}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
          list.setActive(0);
          if (!e.target.value) setSelected(null);
        }}
        onClick={() => setOpen(true)}
        onBlur={close}
        {...list.inputProps}
        {...useField(rest)}
        onKeyDown={list.onKeyDown}
      />
      {selected !== null && !disabled ? (
        <button type="button" className="cl-combobox-icon" aria-label={t.clear} onClick={() => setSelected(null)}>
          <Icon name="no-alt" size={16} />
        </button>
      ) : (
        <Icon name="arrow-down-alt2" size={16} className="cl-combobox-icon" />
      )}
      <Suggestions list={list} options={shown} open={open} onClose={close} anchor={anchor} onPick={pick} selected={selected} empty={t.noMatches} />
    </span>
  );
}

/**
 * The classic tag box: type, separate with commas, remove with ✕.
 * @param {string[]} [props.value] - Tags
 * @param {(value: string[]) => void} [props.onChange] - Receives the new list
 * @param {string[]} [props.suggestions] - Offered while typing
 * @param {string} [props.hint] - Help text; `null` hides it
 * @param {string[]} [props.defaultValue=[]] - Initial tags when uncontrolled
 * @param {string} [props.label] - Accessible name
 */
export function TagInput({ value, defaultValue = [], onChange, suggestions = [], hint, label, className, ...rest }) {
  const t = useStrings();
  const anchor = useRef(null);
  const [tags, setTags] = useControlled(value, defaultValue, onChange);
  const [text, setText] = useState('');
  const [open, setOpen] = useState(false);
  const typed = fold(text.split(',').at(-1), t.code);
  const shown = typed
    ? normalize(suggestions).filter((o) => !tags.includes(o.value) && fold(o.label, t.code).includes(typed)).slice(0, 8)
    : [];
  const visible = open && shown.length > 0;
  const add = (raw) => {
    const next = uniq([...tags, ...raw.split(',').map((s) => s.trim())]);
    if (next.length !== tags.length) setTags(next);
    setText('');
    setOpen(false);
  };
  const pick = (option) => add([...text.split(',').slice(0, -1), option.value].join(','));
  const list = useListbox({ options: shown, open: visible, setOpen, onPick: pick });
  const field = useField(rest);
  const help = hint === undefined ? t.tagsHint : hint;
  return (
    <div className={cx('cl-tags', className)}>
      <div className="cl-tags-row">
        <span ref={anchor} className="cl-tags-field">
          <input
            type="text"
            className="cl-input"
            aria-label={label ?? (field.id ? undefined : t.tags)}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setOpen(true);
              list.setActive(-1);
            }}
            onBlur={() => setOpen(false)}
            {...list.inputProps}
            {...field}
            onKeyDown={(e) => {
              if (list.onKeyDown(e) || e.key !== 'Enter') return;
              e.preventDefault();
              add(text);
            }}
          />
        </span>
        <Button onClick={() => add(text)}>{t.add}</Button>
      </div>
      {help && <p className="cl-help">{help}</p>}
      {tags.length > 0 && (
        <ul className="cl-tag-list">
          {tags.map((tag) => (
            <li key={tag}>
              <button type="button" aria-label={t.removeItem(tag)} onClick={() => setTags(tags.filter((v) => v !== tag))}>
                <Icon name="dismiss" size={16} />
              </button>
              {tag}
            </li>
          ))}
        </ul>
      )}
      <Suggestions list={list} options={shown} open={visible} onClose={() => setOpen(false)} anchor={anchor} onPick={pick} />
    </div>
  );
}
