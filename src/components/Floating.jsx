import { useEffect, useLayoutEffect, useRef } from 'react';
import { useLatest } from '../lib/hooks.js';
import { clamp, cx } from '../lib/utils.js';

// Open layers, innermost last. Escape and outside clicks only reach the top one.
const stack = [];

function place(el, anchor, placement, offset, matchWidth) {
  const a = anchor.getBoundingClientRect();
  if (matchWidth) el.style.minWidth = `${a.width}px`;
  const { offsetWidth: w, offsetHeight: h } = el;
  const vw = document.documentElement.clientWidth;
  const vh = window.innerHeight;
  let [side, align = 'center'] = placement.split('-');
  if (getComputedStyle(anchor).direction === 'rtl') {
    side = { left: 'right', right: 'left' }[side] ?? side;
    if (side === 'top' || side === 'bottom') align = { start: 'end', end: 'start' }[align] ?? align;
  }
  const room = { top: a.top, bottom: vh - a.bottom, left: a.left, right: vw - a.right };
  const need = side === 'top' || side === 'bottom' ? h + offset : w + offset;
  const opposite = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' }[side];
  if (room[side] < need && room[opposite] > room[side]) side = opposite;

  let x;
  let y;
  if (side === 'top' || side === 'bottom') {
    y = side === 'top' ? a.top - h - offset : a.bottom + offset;
    x = align === 'start' ? a.left : align === 'end' ? a.right - w : a.left + (a.width - w) / 2;
  } else {
    x = side === 'left' ? a.left - w - offset : a.right + offset;
    y = align === 'start' ? a.top : align === 'end' ? a.bottom - h : a.top + (a.height - h) / 2;
  }
  el.style.left = `${clamp(x, 4, Math.max(4, vw - w - 4))}px`;
  el.style.top = `${clamp(y, 4, Math.max(4, vh - h - 4))}px`;
  el.dataset.side = side;
}

/**
 * Internal: positions its children next to an anchor in the browser's top layer.
 * It stays in the DOM where it is rendered, so color schemes, dialogs and hover areas keep working.
 */
export function Floating({
  anchor,
  open,
  onClose,
  placement = 'bottom-start',
  offset = 4,
  matchWidth = false,
  passive = false,
  className,
  children,
  ref: outerRef,
  ...rest
}) {
  const ref = useRef(null);
  const close = useLatest(onClose);

  useLayoutEffect(() => {
    if (!open) return undefined;
    const el = ref.current;
    if (outerRef) outerRef.current = el;
    el.showPopover?.();
    const update = () => anchor.current && place(el, anchor.current, placement, offset, matchWidth);
    update();
    // React's autoFocus runs before the popover is visible, so it cannot be used inside.
    el.querySelector('[data-autofocus]')?.focus();
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update);
    observer?.observe(el);
    window.addEventListener('scroll', update, true);
    window.addEventListener('resize', update);
    return () => {
      observer?.disconnect();
      window.removeEventListener('scroll', update, true);
      window.removeEventListener('resize', update);
    };
  }, [open, anchor, outerRef, placement, offset, matchWidth]);

  useEffect(() => {
    if (!open || passive) return undefined;
    const layer = {};
    stack.push(layer);
    const isTop = () => stack.at(-1) === layer;
    const onPointer = (e) => {
      if (isTop() && !ref.current?.contains(e.target) && !anchor.current?.contains(e.target)) close.current?.('outside');
    };
    const onKey = (e) => {
      if (e.key !== 'Escape' || !isTop()) return;
      e.preventDefault();
      e.stopPropagation();
      close.current?.('escape');
    };
    document.addEventListener('pointerdown', onPointer, true);
    document.addEventListener('keydown', onKey, true);
    return () => {
      stack.splice(stack.indexOf(layer), 1);
      document.removeEventListener('pointerdown', onPointer, true);
      document.removeEventListener('keydown', onKey, true);
    };
  }, [open, passive, anchor, close]);

  if (!open) return null;
  return (
    <div ref={ref} popover="manual" className={cx('cl-floating', className)} {...rest}>
      {children}
    </div>
  );
}
