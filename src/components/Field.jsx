import { useId, useMemo } from 'react';
import { FieldContext } from '../lib/context.js';
import { useStrings } from '../lib/hooks.js';
import { cx } from '../lib/utils.js';
import { Icon } from './Icon.jsx';

/**
 * Label, help text and error message around one control. Every control in the library picks up
 * its id, description and error state from here.
 * @param {string} props.label - Visible label
 * @param {ReactNode} [props.help] - Hint under the control
 * @param {ReactNode} [props.error] - Error message; also marks the control as invalid
 * @param {boolean} [props.required] - Marks the field as required
 * @param {boolean} [props.group] - Use for sets of controls such as RadioGroup
 */
export function Field({ label, help, error, required, group, id: ownId, className, children, ...rest }) {
  const t = useStrings();
  const auto = useId();
  const id = ownId ?? auto;
  const describedBy = cx(help && `${id}-help`, error && `${id}-error`) || undefined;
  const context = useMemo(
    () => ({ id, labelId: `${id}-label`, describedBy, invalid: Boolean(error), required }),
    [id, describedBy, error, required],
  );
  const Label = group ? 'span' : 'label';
  return (
    <FieldContext value={context}>
      <div
        className={cx('cl-field', error && 'is-invalid', className)}
        {...(group && { role: 'group', 'aria-labelledby': `${id}-label`, 'aria-describedby': describedBy })}
        {...rest}
      >
        {label && (
          <Label className="cl-field-label" id={`${id}-label`} {...(!group && { htmlFor: id })}>
            {label}
            {required && <span className="cl-required"> ({t.required})</span>}
          </Label>
        )}
        <div className="cl-field-control">
          {children}
          {error && (
            <p className="cl-field-error" id={`${id}-error`}>
              <Icon name="warning" size={16} /> {error}
            </p>
          )}
          {help && (
            <p className="cl-help" id={`${id}-help`}>
              {help}
            </p>
          )}
        </div>
      </div>
    </FieldContext>
  );
}

/** The two-column settings layout: labels on the left, controls on the right. Put `Field`s inside. */
export function SettingsTable({ className, children, ...rest }) {
  return (
    <div className={cx('cl-settings', className)} {...rest}>
      {children}
    </div>
  );
}
