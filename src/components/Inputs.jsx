import { useId, useState } from 'react';
import { useControlled, useField, useStrings } from '../lib/hooks.js';
import { clamp, cx } from '../lib/utils.js';
import { Button } from './Button.jsx';
import { Icon } from './Icon.jsx';

const valueFirst = (onChange) => (e) => onChange?.(e.target.value, e);

/**
 * A single-line text field.
 * @param {string} [props.value] - Controlled value
 * @param {(value: string, event) => void} [props.onChange] - Receives the value first
 * @param {'small'|'normal'|'full'} [props.width='normal'] - Field width
 * @param {ReactNode} [props.prefix] - Fixed text before the field, e.g. `https://`
 * @param {ReactNode} [props.suffix] - Fixed text after the field, e.g. `px`
 */
export function TextInput({ onChange, width = 'normal', prefix, suffix, className, type = 'text', ...rest }) {
  const field = useField(rest);
  const input = (
    <input type={type} className={cx('cl-input', `is-${width}`, className)} onChange={valueFirst(onChange)} {...field} />
  );
  if (!prefix && !suffix) return input;
  return (
    <span className={cx('cl-affix', `is-${width}`)}>
      {prefix && <span className="cl-affix-text">{prefix}</span>}
      {input}
      {suffix && <span className="cl-affix-text">{suffix}</span>}
    </span>
  );
}

/**
 * A multi-line text field.
 * @param {(value: string, event) => void} [props.onChange] - Receives the value first
 * @param {number} [props.rows=4] - Visible lines
 * @param {boolean} [props.code] - Monospaced text
 */
export function Textarea({ onChange, rows = 4, code, className, ...rest }) {
  return (
    <textarea
      rows={rows}
      className={cx('cl-input cl-textarea', code && 'is-code', className)}
      onChange={valueFirst(onChange)}
      {...useField(rest)}
    />
  );
}

/**
 * A native select with the classic arrow.
 * @param {(string|{value, label, disabled})[]} props.options - Choices
 * @param {string} [props.placeholder] - First, empty choice
 * @param {(value: string, event) => void} [props.onChange] - Receives the value first
 */
export function Select({ options = [], placeholder, onChange, className, children, ...rest }) {
  return (
    <select className={cx('cl-select', className)} onChange={valueFirst(onChange)} {...useField(rest)}>
      {placeholder !== undefined && <option value="">{placeholder}</option>}
      {options.map((option) => {
        const { value, label = value, disabled } = typeof option === 'object' ? option : { value: option };
        return (
          <option key={value} value={value} disabled={disabled}>
            {label}
          </option>
        );
      })}
      {children}
    </select>
  );
}

/**
 * A checkbox with its label.
 * @param {ReactNode} props.label - Clickable label
 * @param {boolean} [props.checked] - Controlled state
 * @param {(checked: boolean, event) => void} [props.onChange] - Receives the state first
 * @param {boolean} [props.indeterminate] - Shows a dash, for partly selected groups
 * @param {string} [props.help] - Hint under the label
 */
export function Checkbox({ label, help, onChange, indeterminate = false, className, ...rest }) {
  const id = useId();
  return (
    <label className={cx('cl-choice', className)}>
      <input
        type="checkbox"
        className="cl-checkbox"
        ref={(el) => {
          if (el) el.indeterminate = indeterminate;
        }}
        onChange={(e) => onChange?.(e.target.checked, e)}
        aria-describedby={help ? id : undefined}
        {...rest}
      />
      <span>
        {label}
        {help && (
          <span className="cl-choice-help" id={id}>
            {help}
          </span>
        )}
      </span>
    </label>
  );
}

/**
 * Several checkboxes that share one array value.
 * @param {(string|{value, label, help, disabled})[]} props.options - Choices
 * @param {string[]} [props.value] - Selected values
 * @param {(value: string[]) => void} [props.onChange] - Receives the new array
 * @param {string[]} [props.defaultValue=[]] - Initial values when uncontrolled
 */
export function CheckboxGroup({ options, value, defaultValue = [], onChange, className }) {
  const [selected, setSelected] = useControlled(value, defaultValue, onChange);
  return (
    <div className={cx('cl-choices', className)}>
      {options.map((option) => {
        const { value: v, label = v, ...rest } = typeof option === 'object' ? option : { value: option };
        return (
          <Checkbox
            key={v}
            label={label}
            checked={selected.includes(v)}
            onChange={(on) => setSelected(on ? [...selected, v] : selected.filter((s) => s !== v))}
            {...rest}
          />
        );
      })}
    </div>
  );
}

/**
 * One choice out of a few. Wrap it in `<Field group>` to give it a label.
 * @param {(string|{value, label, help, disabled})[]} props.options - Choices
 * @param {string} [props.value] - Selected value
 * @param {(value: string) => void} [props.onChange] - Receives the new value
 * @param {boolean} [props.inline] - Puts the choices on one line
 * @param {string} [props.defaultValue] - Initial value when uncontrolled
 * @param {string} [props.name] - Form field name
 * @param {string} [props.label] - Accessible name; not needed inside `Field`
 */
export function RadioGroup({ options, value, defaultValue, onChange, name, inline, className, label }) {
  const auto = useId();
  const [selected, setSelected] = useControlled(value, defaultValue, onChange);
  return (
    <div className={cx('cl-choices', inline && 'is-inline', className)} role={label ? 'radiogroup' : undefined} aria-label={label}>
      {options.map((option) => {
        const { value: v, label: text = v, help, disabled } = typeof option === 'object' ? option : { value: option };
        return (
          <label className="cl-choice" key={v}>
            <input
              type="radio"
              className="cl-radio"
              name={name ?? auto}
              value={v}
              checked={selected === v}
              disabled={disabled}
              onChange={() => setSelected(v)}
            />
            <span>
              {text}
              {help && <span className="cl-choice-help">{help}</span>}
            </span>
          </label>
        );
      })}
    </div>
  );
}

/**
 * An on/off setting that applies immediately.
 * @param {ReactNode} props.label - Clickable label
 * @param {boolean} [props.checked] - Controlled state
 * @param {(checked: boolean) => void} [props.onChange] - Receives the new state
 * @param {boolean} [props.defaultChecked=false] - Initial state when uncontrolled
 */
export function Switch({ label, checked, defaultChecked = false, onChange, className, ...rest }) {
  const [on, setOn] = useControlled(checked, defaultChecked, onChange);
  return (
    <label className={cx('cl-choice cl-switch-row', className)}>
      <input type="checkbox" role="switch" className="cl-switch" checked={on} onChange={(e) => setOn(e.target.checked)} {...rest} />
      <span>{label}</span>
    </label>
  );
}

/**
 * A number field with step buttons.
 * @param {number|null} [props.value] - Controlled value; `null` when empty
 * @param {(value: number|null) => void} [props.onChange] - Receives the number
 * @param {number} [props.min] - Lowest value
 * @param {number} [props.max] - Highest value
 * @param {number} [props.step=1] - Step size
 * @param {string} [props.suffix] - Unit after the field
 * @param {number|null} [props.defaultValue=null] - Initial number when uncontrolled
 */
export function NumberInput({
  value,
  defaultValue = null,
  onChange,
  min = -Infinity,
  max = Infinity,
  step = 1,
  suffix,
  disabled,
  className,
  ...rest
}) {
  const t = useStrings();
  const [number, setNumber] = useControlled(value, defaultValue, onChange);
  const [draft, setDraft] = useState(null);
  const digits = (String(step).split('.')[1] || '').length;
  const commit = (n) => {
    setDraft(null);
    setNumber(n === null ? null : clamp(Number(n.toFixed(Math.max(digits, 0))), min, max));
  };
  const nudge = (by) => commit((number ?? (Number.isFinite(min) ? min : 0)) + by * step);
  const read = () => {
    if (draft === null) return;
    const n = Number(draft.replace(',', '.'));
    commit(draft.trim() === '' ? null : Number.isFinite(n) ? n : number);
  };
  return (
    <span className={cx('cl-number', className)}>
      <span className="cl-number-box">
        <input
          type="text"
          inputMode="decimal"
          role="spinbutton"
          aria-valuenow={number ?? undefined}
          aria-valuemin={Number.isFinite(min) ? min : undefined}
          aria-valuemax={Number.isFinite(max) ? max : undefined}
          className="cl-input"
          value={draft ?? number ?? ''}
          disabled={disabled}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={read}
          {...useField(rest)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') read();
            if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
            e.preventDefault();
            nudge((e.key === 'ArrowUp' ? 1 : -1) * (e.shiftKey ? 10 : 1));
          }}
        />
        <span className="cl-number-steps">
          <button type="button" tabIndex={-1} aria-label={t.increase} disabled={disabled || number >= max} onClick={() => nudge(1)}>
            <Icon name="arrow-up" size={16} />
          </button>
          <button
            type="button"
            tabIndex={-1}
            aria-label={t.decrease}
            disabled={disabled || (number !== null && number <= min)}
            onClick={() => nudge(-1)}
          >
            <Icon name="arrow-down" size={16} />
          </button>
        </span>
      </span>
      {suffix && <span className="cl-muted">{suffix}</span>}
    </span>
  );
}

/**
 * A range slider with its current value.
 * @param {number} [props.value] - Controlled value
 * @param {(value: number) => void} [props.onChange] - Receives the number
 * @param {(value: number) => string} [props.format] - Text next to the slider
 * @param {number} [props.defaultValue=0] - Initial number when uncontrolled
 * @param {number} [props.min=0] - Lowest value
 * @param {number} [props.max=100] - Highest value
 * @param {number} [props.step=1] - Step size
 */
export function Slider({ value, defaultValue = 0, onChange, min = 0, max = 100, step = 1, format = String, className, ...rest }) {
  const [number, setNumber] = useControlled(value, defaultValue, onChange);
  return (
    <span className={cx('cl-slider', className)}>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={number}
        aria-valuetext={format(number)}
        style={{ '--cl-fill': `${((number - min) / (max - min)) * 100}%` }}
        onChange={(e) => setNumber(Number(e.target.value))}
        {...useField(rest)}
      />
      <output>{format(number)}</output>
    </span>
  );
}

const score = (password) => {
  if (!password) return -1;
  const kinds = [/\p{Ll}/u, /\p{Lu}/u, /\d/, /[^\p{L}\d]/u].filter((re) => re.test(password)).length;
  const varied = new Set(password).size;
  if (password.length < 6 || varied < 4) return 0;
  if (password.length >= 16 && varied >= 10) return 3;
  return password.length >= 12 && kinds >= 3 ? 3 : password.length >= 9 && kinds >= 2 ? 2 : 1;
};

/**
 * A password field with a show button and an optional strength bar.
 * @param {string} [props.value] - Controlled value
 * @param {(value: string) => void} [props.onChange] - Receives the value
 * @param {boolean} [props.meter] - Shows the strength bar
 * @param {(password: string) => 0|1|2|3} [props.strength] - Your own scorer, e.g. zxcvbn
 * @param {string} [props.defaultValue=''] - Initial text when uncontrolled
 */
export function PasswordInput({ value, defaultValue = '', onChange, meter, strength = score, className, ...rest }) {
  const t = useStrings();
  const meterId = useId();
  const [text, setText] = useControlled(value, defaultValue, onChange);
  const [visible, setVisible] = useState(false);
  const level = text ? strength(text) : -1;
  const field = useField(rest);
  return (
    <span className={cx('cl-password', className)}>
      <span className="cl-password-row">
        <input
          type={visible ? 'text' : 'password'}
          className="cl-input"
          value={text}
          autoComplete="new-password"
          spellCheck={false}
          onChange={(e) => setText(e.target.value)}
          {...field}
          aria-describedby={cx(field['aria-describedby'], meter && meterId) || undefined}
        />
        <Button
          icon={visible ? 'hidden' : 'visibility'}
          aria-label={visible ? t.hidePassword : t.showPassword}
          onClick={() => setVisible(!visible)}
        />
      </span>
      {meter && (
        <span className={cx('cl-strength', level >= 0 && `is-${level}`)} id={meterId} aria-live="polite">
          {level >= 0 ? t.strength[level] : '\u00a0'}
        </span>
      )}
    </span>
  );
}

/**
 * A search field with its button. `onSearch` runs on submit and when the field is cleared.
 * @param {(query: string) => void} props.onSearch - Receives the trimmed query
 * @param {string} [props.label] - Button text and accessible name
 * @param {boolean} [props.live] - Calls `onSearch` while typing and hides the button
 * @param {string} [props.defaultValue=''] - Initial query
 * @param {string} [props.placeholder] - Hint inside the field
 */
export function SearchBox({ onSearch, defaultValue = '', label, live, placeholder, className, ...rest }) {
  const t = useStrings();
  const text = label ?? t.search;
  return (
    <form
      role="search"
      className={cx('cl-search', className)}
      onSubmit={(e) => {
        e.preventDefault();
        onSearch?.(new FormData(e.currentTarget).get('q').trim());
      }}
      {...rest}
    >
      <input
        type="search"
        name="q"
        className="cl-input"
        aria-label={text}
        placeholder={placeholder}
        defaultValue={defaultValue}
        onChange={(e) => (live || !e.target.value) && onSearch?.(e.target.value.trim())}
      />
      {!live && <Button type="submit">{text}</Button>}
    </form>
  );
}
