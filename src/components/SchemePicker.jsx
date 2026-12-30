import { useId } from 'react';
import { useControlled, useStrings } from '../lib/hooks.js';
import { cx } from '../lib/utils.js';

/** Scheme names with the four colors shown in the picker: submenu, menu, highlight, accent. */
export const schemes = {
  default: ['#2c3338', '#1d2327', '#2271b1', '#72aee6'],
  light: ['#ffffff', '#e5e5e5', '#646970', '#007190'],
  modern: ['#0c0c0c', '#1e1e1e', '#3858e9', '#7b90ff'],
  blue: ['#064b63', '#096484', '#74b6ce', '#e1a948'],
  coffee: ['#46403c', '#59524c', '#c7a589', '#86633f'],
  ectoplasm: ['#413256', '#523f6d', '#a3b745', '#c0d36a'],
  midnight: ['#25282b', '#363b3f', '#d03c32', '#69a8bb'],
  ocean: ['#475c63', '#566e76', '#9ebaa0', '#aa9d88'],
  sunrise: ['#9c2f2b', '#b43c38', '#dd823b', '#ccaf0b'],
};

/**
 * The color scheme chooser from the profile screen. Pass the result to `ClassicProvider`.
 * @param {string} [props.value] - Scheme name
 * @param {(scheme: string) => void} [props.onChange] - Receives the new name
 * @param {string} [props.defaultValue='default'] - Initial scheme when uncontrolled
 */
export function SchemePicker({ value, defaultValue = 'default', onChange, className, ...rest }) {
  const t = useStrings();
  const name = useId();
  const [selected, setSelected] = useControlled(value, defaultValue, onChange);
  return (
    <div role="radiogroup" aria-label={t.colorScheme} className={cx('cl-schemes', className)} {...rest}>
      {Object.entries(schemes).map(([key, colors]) => (
        <label key={key} className={cx(selected === key && 'is-selected')}>
          <span className="cl-choice">
            <input type="radio" className="cl-radio" name={name} checked={selected === key} onChange={() => setSelected(key)} />
            <span>{t.schemes[key]}</span>
          </span>
          <span className="cl-scheme-colors" aria-hidden="true">
            {colors.map((c) => (
              <span key={c} style={{ backgroundColor: c }} />
            ))}
          </span>
        </label>
      ))}
    </div>
  );
}
