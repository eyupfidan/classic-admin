import { cloneElement, useId, useRef, useState } from 'react';
import { useControlled } from '../lib/hooks.js';
import { cx } from '../lib/utils.js';
import { Floating } from './Floating.jsx';

/**
 * A white box with free content, opened from a button.
 * @param {ReactElement} props.trigger - A single button element
 * @param {ReactNode|Function} props.children - Content, or `(close) => content`
 * @param {string} [props.label] - Accessible name
 * @param {string} [props.placement='bottom-start'] - Side and alignment
 * @param {boolean} [props.open] - Controls the popover from outside
 * @param {(open: boolean) => void} [props.onOpenChange] - Called when it opens or closes
 */
export function Popover({ trigger, children, label, placement, open, onOpenChange, className }) {
  const [shown, setShown] = useControlled(open, false, onOpenChange);
  const anchor = useRef(null);
  const close = (reason) => {
    setShown(false);
    if (reason !== 'outside') anchor.current?.querySelector('[aria-haspopup]')?.focus();
  };
  return (
    <span className="cl-anchor" ref={anchor}>
      {cloneElement(trigger, {
        'aria-haspopup': 'dialog',
        'aria-expanded': shown,
        onClick: (e) => {
          trigger.props.onClick?.(e);
          setShown(!shown);
        },
      })}
      <Floating
        open={shown}
        onClose={close}
        anchor={anchor}
        placement={placement}
        role="dialog"
        aria-label={label}
        className={cx('cl-popover', className)}
      >
        {typeof children === 'function' ? children(close) : children}
      </Floating>
    </span>
  );
}

/**
 * A short hint on hover and keyboard focus.
 * @param {string} props.text - The hint
 * @param {ReactElement} props.children - A single focusable element
 * @param {string} [props.placement='top'] - Preferred side
 */
export function Tooltip({ text, placement = 'top', children }) {
  const [open, setOpen] = useState(false);
  const anchor = useRef(null);
  const timer = useRef(0);
  const id = useId();
  const show = (delay) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(true), delay);
  };
  const hide = () => {
    clearTimeout(timer.current);
    setOpen(false);
  };
  return (
    <span
      className="cl-anchor"
      ref={anchor}
      onPointerEnter={(e) => e.pointerType !== 'touch' && show(250)}
      onPointerLeave={hide}
      onFocus={(e) => e.target.matches(':focus-visible') && show(0)}
      onBlur={hide}
      onKeyDown={(e) => e.key === 'Escape' && hide()}
      onPointerDown={hide}
    >
      {cloneElement(children, { 'aria-describedby': open ? id : children.props['aria-describedby'] })}
      <Floating open={open} passive anchor={anchor} placement={placement} offset={7} role="tooltip" id={id} className="cl-tooltip">
        {text}
      </Floating>
    </span>
  );
}
