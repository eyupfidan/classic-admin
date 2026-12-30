import { useEffect, useMemo, useRef, useState } from 'react';
import { useControlled, useField, useStrings } from '../lib/hooks.js';
import { cx, formatDate, fromISODate, toISODate } from '../lib/utils.js';
import { Button } from './Button.jsx';
import { Floating } from './Floating.jsx';
import { Icon } from './Icon.jsx';

const addDays = (date, n) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + n);
const addMonths = (date, n) => {
  const last = new Date(date.getFullYear(), date.getMonth() + n + 1, 0).getDate();
  return new Date(date.getFullYear(), date.getMonth() + n, Math.min(date.getDate(), last));
};
// 0 = Sunday. Firefox has no week data yet, hence the fallback.
const firstWeekday = (code) => {
  const locale = new Intl.Locale(code);
  const info = locale.getWeekInfo?.() ?? locale.weekInfo;
  return info ? info.firstDay % 7 : code.startsWith('en') ? 0 : 1;
};

/**
 * A month grid. Arrow keys move by day and week, Page Up/Down by month.
 * @param {string|null} [props.value] - Selected day as `YYYY-MM-DD`
 * @param {(value: string) => void} [props.onChange] - Receives the picked day
 * @param {string} [props.min] - Earliest day
 * @param {string} [props.max] - Latest day
 * @param {string[]} [props.marked] - Days with a dot, e.g. days with posts
 * @param {string|null} [props.defaultValue=null] - Initial day when uncontrolled
 * @param {boolean} [props.autoFocus] - Moves the focus to the selected day
 */
export function Calendar({ value, defaultValue = null, onChange, min, max, marked = [], autoFocus, className, ...rest }) {
  const t = useStrings();
  const grid = useRef(null);
  const [selected, setSelected] = useControlled(value, defaultValue, onChange);
  const [cursor, setCursor] = useState(() => fromISODate(selected) ?? new Date());
  const moveFocus = useRef(Boolean(autoFocus));
  const today = toISODate(new Date());
  const cursorKey = toISODate(cursor);
  const start = firstWeekday(t.code);

  const { weeks, names } = useMemo(() => {
    const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    const from = addDays(first, -((first.getDay() - start + 7) % 7));
    const days = Array.from({ length: 42 }, (_, i) => addDays(from, i));
    const rows = Array.from({ length: 6 }, (_, i) => days.slice(i * 7, i * 7 + 7));
    return {
      weeks: rows.filter((week) => week.some((d) => d.getMonth() === cursor.getMonth())),
      names: rows[0].map((d) => ({
        short: d.toLocaleDateString(t.code, { weekday: 'short' }),
        long: d.toLocaleDateString(t.code, { weekday: 'long' }),
      })),
    };
  }, [cursor, start, t.code]);

  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    grid.current.querySelector('[tabindex="0"]')?.focus();
  }, [cursorKey]);

  const go = (date) => {
    moveFocus.current = true;
    setCursor(date);
  };
  const onKeyDown = (e) => {
    const flip = t.dir === 'rtl' ? -1 : 1;
    const next = {
      ArrowLeft: () => addDays(cursor, -flip),
      ArrowRight: () => addDays(cursor, flip),
      ArrowUp: () => addDays(cursor, -7),
      ArrowDown: () => addDays(cursor, 7),
      PageUp: () => addMonths(cursor, -1),
      PageDown: () => addMonths(cursor, 1),
      Home: () => addDays(cursor, -((cursor.getDay() - start + 7) % 7)),
      End: () => addDays(cursor, 6 - ((cursor.getDay() - start + 7) % 7)),
    }[e.key];
    if (!next) return;
    e.preventDefault();
    go(next());
  };

  return (
    <div className={cx('cl-calendar', className)} {...rest}>
      <div className="cl-calendar-head">
        <button type="button" aria-label={t.previousMonth} onClick={() => setCursor(addMonths(cursor, -1))}>
          <Icon name={t.dir === 'rtl' ? 'arrow-right-alt2' : 'arrow-left-alt2'} size={16} />
        </button>
        <strong aria-live="polite">{cursor.toLocaleDateString(t.code, { month: 'long', year: 'numeric' })}</strong>
        <button type="button" aria-label={t.nextMonth} onClick={() => setCursor(addMonths(cursor, 1))}>
          <Icon name={t.dir === 'rtl' ? 'arrow-left-alt2' : 'arrow-right-alt2'} size={16} />
        </button>
      </div>
      <table role="grid" ref={grid} onKeyDown={onKeyDown}>
        <thead>
          <tr>
            {names.map((name) => (
              <th key={name.long} scope="col" abbr={name.long}>
                {name.short}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week) => (
            <tr key={toISODate(week[0])}>
              {week.map((day) => {
                const key = toISODate(day);
                return (
                  <td key={key} role="gridcell" aria-selected={key === selected}>
                    <button
                      type="button"
                      tabIndex={key === cursorKey ? 0 : -1}
                      disabled={(min && key < min) || (max && key > max)}
                      aria-label={formatDate(day, t.code, { day: 'numeric', month: 'long', year: 'numeric', weekday: 'long' })}
                      aria-current={key === today ? 'date' : undefined}
                      className={cx(
                        day.getMonth() !== cursor.getMonth() && 'is-outside',
                        key === selected && 'is-selected',
                        marked.includes(key) && 'is-marked',
                      )}
                      onClick={() => {
                        setCursor(day);
                        setSelected(key);
                      }}
                    >
                      {day.getDate()}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * A date field that opens a Calendar.
 * @param {string|null} [props.value] - Day as `YYYY-MM-DD`
 * @param {(value: string|null) => void} [props.onChange] - Receives the day, or `null` when cleared
 * @param {string} [props.placeholder] - Text while empty
 * @param {string|null} [props.defaultValue=null] - Initial day when uncontrolled
 * @param {string} [props.min] - First day that can be chosen
 * @param {string} [props.max] - Last day that can be chosen
 * @param {boolean} [props.clearable=true] - Shows a button that empties the field
 */
export function DateInput({ value, defaultValue = null, onChange, min, max, placeholder, clearable = true, disabled, className, ...rest }) {
  const t = useStrings();
  const anchor = useRef(null);
  const [date, setDate] = useControlled(value, defaultValue, onChange);
  const [open, setOpen] = useState(false);
  const { required: _required, 'aria-invalid': _invalid, ...field } = useField(rest);
  const done = (reason) => {
    setOpen(false);
    if (reason !== 'outside') anchor.current?.querySelector('button')?.focus();
  };
  return (
    <span className={cx('cl-date', className)} ref={anchor}>
      <button
        type="button"
        className="cl-input cl-date-button"
        aria-haspopup="dialog"
        aria-expanded={open}
        disabled={disabled}
        onClick={() => setOpen(!open)}
        {...field}
      >
        <Icon name="calendar-alt" size={18} />
        <span className={cx(!date && 'cl-muted')}>
          {date ? formatDate(fromISODate(date), t.code, { day: 'numeric', month: 'long', year: 'numeric' }) : placeholder ?? t.pickDate}
        </span>
      </button>
      <Floating open={open} onClose={done} anchor={anchor} role="dialog" aria-label={t.pickDate} className="cl-popover">
        <Calendar
          autoFocus
          value={date}
          min={min}
          max={max}
          onChange={(next) => {
            setDate(next);
            done();
          }}
        />
        <div className="cl-calendar-foot">
          <Button
            variant="link"
            onClick={() => {
              setDate(toISODate(new Date()));
              done();
            }}
          >
            {t.today}
          </Button>
          {clearable && date && (
            <Button
              variant="link"
              onClick={() => {
                setDate(null);
                done();
              }}
            >
              {t.clear}
            </Button>
          )}
        </div>
      </Floating>
    </span>
  );
}
