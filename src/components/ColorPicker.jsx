import { useRef, useState } from 'react';
import { hexToHsv, hsvToHex, parseHex } from '../lib/color.js';
import { useControlled, useField, useStrings } from '../lib/hooks.js';
import { clamp, cx } from '../lib/utils.js';
import { Button } from './Button.jsx';
import { Floating } from './Floating.jsx';

const PALETTE = ['#1d2327', '#ffffff', '#d63638', '#dba617', '#f0c33c', '#00a32a', '#2271b1', '#8b5cf6'];

/**
 * The classic "Select Color" button with a color area, hue slider, hex field and palette.
 * @param {string|null} [props.value] - Color as `#rrggbb`
 * @param {(value: string|null) => void} [props.onChange] - Receives the color, or `null` when cleared
 * @param {string[]} [props.palette] - Ready-made colors
 * @param {string} [props.label] - Button text
 * @param {string|null} [props.defaultValue=null] - Initial color when uncontrolled
 */
export function ColorPicker({ value, defaultValue = null, onChange, palette = PALETTE, label, disabled, className, ...rest }) {
  const t = useStrings();
  const anchor = useRef(null);
  const [color, setColor] = useControlled(value, defaultValue, onChange);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(null);
  // Hue has to survive while the color is gray, white or black.
  const [hue, setHue] = useState(0);
  const parsed = hexToHsv(parseHex(color) ?? '#ffffff');
  const hsv = { ...parsed, h: parsed.s && parsed.v ? parsed.h : hue };
  const { required: _r, 'aria-invalid': _i, ...field } = useField(rest);

  const update = (next) => {
    const merged = { ...hsv, ...next };
    setHue(merged.h);
    setDraft(null);
    setColor(hsvToHex(merged));
  };
  const fromPointer = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    update({ s: clamp((e.clientX - box.left) / box.width, 0, 1), v: 1 - clamp((e.clientY - box.top) / box.height, 0, 1) });
  };
  const onKeyDown = (e) => {
    const step = e.shiftKey ? 0.1 : 0.02;
    const next = {
      ArrowLeft: { s: hsv.s - step },
      ArrowRight: { s: hsv.s + step },
      ArrowUp: { v: hsv.v + step },
      ArrowDown: { v: hsv.v - step },
    }[e.key];
    if (!next) return;
    e.preventDefault();
    for (const key in next) next[key] = clamp(next[key], 0, 1);
    update(next);
  };

  return (
    <span className={cx('cl-color', className)} ref={anchor}>
      <button
        type="button"
        className="cl-color-button"
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        {...field}
      >
        <span className={cx('cl-color-sample', !color && 'is-empty')} style={{ backgroundColor: color ?? undefined }} />
        <span className="cl-color-text">{label ?? t.selectColor}</span>
      </button>
      <Floating
        open={open}
        anchor={anchor}
        role="dialog"
        aria-label={label ?? t.selectColor}
        className="cl-popover cl-color-panel"
        onClose={(reason) => {
          setOpen(false);
          if (reason === 'escape') anchor.current.querySelector('button').focus();
        }}
      >
        <div
          className="cl-color-area"
          role="slider"
          tabIndex={0}
          aria-label={t.saturation}
          aria-valuenow={Math.round(hsv.s * 100)}
          aria-valuetext={`${Math.round(hsv.s * 100)}%, ${Math.round(hsv.v * 100)}%`}
          style={{ backgroundColor: hsvToHex({ h: hsv.h, s: 1, v: 1 }) }}
          onKeyDown={onKeyDown}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            fromPointer(e);
          }}
          onPointerMove={(e) => e.buttons === 1 && fromPointer(e)}
        >
          <span style={{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%` }} />
        </div>
        <input
          type="range"
          className="cl-color-hue"
          min={0}
          max={359}
          value={Math.round(hsv.h)}
          aria-label={t.hue}
          onChange={(e) => (parsed.s ? update({ h: Number(e.target.value) }) : setHue(Number(e.target.value)))}
        />
        <div className="cl-color-row">
          <input
            type="text"
            className="cl-input"
            aria-label={t.hexValue}
            value={draft ?? color ?? ''}
            placeholder="#"
            maxLength={7}
            onChange={(e) => {
              setDraft(e.target.value);
              const hex = parseHex(e.target.value);
              if (hex && e.target.value.replace('#', '').length === 6) setColor(hex);
            }}
            onBlur={() => {
              const hex = draft !== null && parseHex(draft);
              if (hex) setColor(hex);
              setDraft(null);
            }}
          />
          <Button
            onClick={() => {
              setDraft(null);
              setColor(null);
            }}
          >
            {t.clear}
          </Button>
        </div>
        <div className="cl-color-palette">
          {palette.map((c) => (
            <button
              key={c}
              type="button"
              aria-label={c}
              aria-pressed={c === color}
              style={{ backgroundColor: c }}
              onClick={() => {
                setDraft(null);
                setColor(c);
              }}
            />
          ))}
        </div>
      </Floating>
    </span>
  );
}
