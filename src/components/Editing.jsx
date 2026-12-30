import { useEffect, useMemo, useRef, useState } from 'react';
import { useLatest, useStrings } from '../lib/hooks.js';
import { cx, formatDate } from '../lib/utils.js';
import { Avatar } from './Badge.jsx';
import { Button } from './Button.jsx';
import { Floating } from './Floating.jsx';
import { Icon } from './Icon.jsx';
import { Modal } from './Modal.jsx';
import { Spinner } from './Spinner.jsx';

/**
 * One line about automatic saving, for the `status` of `ClassicEditor`. Takes the result of `useAutosave()`.
 * @param {'idle'|'waiting'|'saving'|'saved'|'failed'} props.status - State of the last save
 * @param {Date|null} [props.savedAt] - Time of the last successful save
 */
export function AutosaveStatus({ status, savedAt, className, ...rest }) {
  const t = useStrings();
  const time = savedAt && new Date(savedAt).toLocaleTimeString(t.code, { hour: '2-digit', minute: '2-digit' });
  return (
    <span className={cx('cl-autosave', status === 'failed' && 'is-failed', className)} aria-live="polite" {...rest}>
      {status === 'saving' && (
        <>
          <Spinner size={14} label={null} /> {t.saving}
        </>
      )}
      {status === 'failed' && (
        <>
          <Icon name="warning" size={16} /> {t.autosaveFailed}
        </>
      )}
      {status !== 'saving' && status !== 'failed' && time && t.savedAt(time)}
    </span>
  );
}

/**
 * Tells that somebody else is editing the same post. Your server has to know who is editing what.
 * @param {boolean} props.open - Whether it is shown
 * @param {string} props.name - The other person
 * @param {string} [props.avatar] - Picture address
 * @param {string|number|Date} [props.since] - Time of their last activity
 * @param {Function} props.onBack - Leaves the post; also runs on Escape
 * @param {Function} [props.onTakeOver] - Shows "Take over"
 */
export function PostLockDialog({ open, name, avatar, since, onBack, onTakeOver }) {
  const t = useStrings();
  return (
    <Modal
      open={open}
      onClose={onBack}
      size="small"
      title={t.lockTitle}
      footer={
        <>
          {onTakeOver && <Button onClick={() => onTakeOver()}>{t.takeOver}</Button>}
          <Button variant="primary" data-autofocus onClick={() => onBack()}>
            {t.goBack}
          </Button>
        </>
      }
    >
      <div className="cl-lock">
        <Avatar name={name ?? ''} src={avatar} size={64} aria-hidden="true" />
        <div>
          <p>{t.lockText(name)}</p>
          {since && <p className="cl-help">{t.lastActive(formatDate(since, t.code, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }))}</p>}
        </div>
      </div>
    </Modal>
  );
}

/**
 * Introduces a screen with small boxes that point at its parts, one after the other. One step makes a single pointer.
 * Remember on your side that it was seen.
 * @param {{target, title, content, placement}[]} props.steps - `target` is a CSS selector; steps without a visible target are skipped
 * @param {boolean} props.open - Whether it is shown
 * @param {(finished: boolean) => void} props.onClose - Called after the last step, or with `false` when dismissed
 */
export function Tour({ steps, open, onClose }) {
  const t = useStrings();
  const [index, setIndex] = useState(0);
  const box = useRef(null);
  const close = useLatest((finished) => {
    setIndex(0);
    onClose(finished);
  });
  const find = (i) => {
    const el = steps[i] && document.querySelector(steps[i].target);
    return el?.getClientRects().length ? el : null;
  };
  const next = (from, by) => {
    let i = from + by;
    while (i >= 0 && i < steps.length && !find(i)) i += by;
    return i >= 0 && i < steps.length ? i : null;
  };
  const target = open ? find(index) : null;
  const anchor = useMemo(() => ({ current: target }), [target]);

  useEffect(() => {
    if (!open) return undefined;
    if (!target) {
      const first = next(index, 1);
      if (first === null) close.current(true);
      else setIndex(first);
      return undefined;
    }
    target.setAttribute('data-cl-tour', '');
    target.scrollIntoView({ block: 'center' });
    box.current?.focus();
    return () => target.removeAttribute('data-cl-tour');
  }, [open, target]);
  useEffect(() => {
    if (!open) return undefined;
    const previous = document.activeElement;
    const onKey = (e) => e.key === 'Escape' && close.current(false);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      previous?.focus?.();
    };
  }, [open, close]);

  if (!open || !target) return null;
  const step = steps[index];
  const back = next(index, -1);
  const forward = next(index, 1);
  return (
    <Floating open passive anchor={anchor} placement={step.placement ?? 'bottom-start'} offset={12} className="cl-tour" role="dialog" aria-label={step.title}>
      <div ref={box} tabIndex={-1}>
        <h3>
          <Icon name="info" /> {step.title}
        </h3>
        <div className="cl-tour-body">{step.content}</div>
        <footer>
          {forward !== null && (
            <Button variant="link" onClick={() => close.current(false)}>
              {t.dismissTour}
            </Button>
          )}
          {steps.length > 1 && <span className="cl-muted">{t.stepOf(index + 1, steps.length)}</span>}
          {back !== null && <Button onClick={() => setIndex(back)}>{t.back}</Button>}
          <Button variant="primary" onClick={() => (forward === null ? close.current(true) : setIndex(forward))}>
            {forward === null ? t.done : t.next}
          </Button>
        </footer>
      </div>
    </Floating>
  );
}
