import { useEffect, useMemo, useRef, useState } from 'react';
import { dragCrop, fitRatio, roundCrop } from '../lib/crop.js';
import { useLatest, useStrings } from '../lib/hooks.js';
import { clamp, cx } from '../lib/utils.js';
import { Button } from './Button.jsx';
import { Field } from './Field.jsx';
import { NumberInput, Select } from './Inputs.jsx';
import { Notice } from './Notice.jsx';
import { Spinner } from './Spinner.jsx';

const RATIOS = ['1:1', '4:3', '3:2', '16:9', '3:4', '2:3'];
const CORNERS = ['nw', 'ne', 'sw', 'se'];
const EDGES = ['n', 'e', 's', 'w'];

function paint(width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const context = canvas.getContext('2d');
  context.imageSmoothingQuality = 'high';
  draw(context, canvas);
  return canvas;
}

/** Every step is applied to the untouched original again, so undo loses no quality. */
function apply(image, steps) {
  const start = paint(image.naturalWidth || 300, image.naturalHeight || 150, (c, { width, height }) => c.drawImage(image, 0, 0, width, height));
  return steps.reduce((from, step) => {
    const { width, height } = from;
    if (step.type === 'rotate') {
      return paint(height, width, (c) => {
        c.translate(height / 2, width / 2);
        c.rotate((step.by * Math.PI) / 180);
        c.drawImage(from, -width / 2, -height / 2);
      });
    }
    if (step.type === 'flip') {
      return paint(width, height, (c) => {
        c.translate(step.axis === 'x' ? width : 0, step.axis === 'y' ? height : 0);
        c.scale(step.axis === 'x' ? -1 : 1, step.axis === 'y' ? -1 : 1);
        c.drawImage(from, 0, 0);
      });
    }
    if (step.type === 'crop') return paint(step.width, step.height, (c) => c.drawImage(from, -step.x, -step.y));
    return paint(step.width, step.height, (c) => c.drawImage(from, 0, 0, step.width, step.height));
  }, start);
}

const typeOf = (src) => {
  const [, data, extension] = /^data:(image\/[\w+]+)|\.(png|webp|gif|svg)(?:[?#]|$)/i.exec(src) ?? [];
  const kind = (data ?? extension ?? '').toLowerCase();
  if (kind.includes('webp')) return 'image/webp';
  return /png|gif|svg/.test(kind) ? 'image/png' : 'image/jpeg';
};

/**
 * Crop, rotate, flip and scale a picture in the browser. The original file is not changed: `onSave` receives a new one.
 * Pictures from another domain need CORS headers there.
 * @param {string} props.src - Picture address
 * @param {(file: Blob, size: {width, height}) => void|Promise<void>} props.onSave - Receives the new picture
 * @param {Function} [props.onCancel] - Shows the cancel button
 * @param {string} [props.type] - Format of the result, e.g. `image/webp`; follows the original when empty
 * @param {number} [props.quality=0.9] - From 0 to 1, for JPEG and WebP
 */
export function ImageEditor({ src, onSave, onCancel, type, quality = 0.9, className, ...rest }) {
  const t = useStrings();
  const [image, setImage] = useState(null);
  const [problem, setProblem] = useState(null);
  const [steps, setSteps] = useState([]);
  const [undone, setUndone] = useState([]);
  const [crop, setCrop] = useState(null);
  const [ratio, setRatio] = useState('');
  const [size, setSize] = useState(null);
  const [busy, setBusy] = useState(false);
  const view = useRef(null);
  const frame = useRef(null);
  const drag = useRef(null);

  useEffect(() => {
    let current = true;
    const next = new Image();
    if (/^https?:/i.test(src) && new URL(src).origin !== window.location.origin) next.crossOrigin = 'anonymous';
    next.onload = () => current && setImage(next);
    next.onerror = () => current && setProblem(t.imageFailed);
    setImage(null);
    setProblem(null);
    setSteps([]);
    setUndone([]);
    setCrop(null);
    next.src = src;
    return () => {
      current = false;
    };
  }, [src]);

  const result = useMemo(() => image && apply(image, steps), [image, steps]);
  useEffect(() => {
    if (!result || !view.current) return;
    view.current.width = result.width;
    view.current.height = result.height;
    view.current.getContext('2d').drawImage(result, 0, 0);
    setSize({ width: result.width, height: result.height });
  }, [result]);

  const add = (step) => {
    setSteps([...steps, step]);
    setUndone([]);
    setCrop(null);
  };
  const undo = () => {
    setUndone([steps.at(-1), ...undone]);
    setSteps(steps.slice(0, -1));
    setCrop(null);
  };
  const redo = () => {
    setSteps([...steps, undone[0]]);
    setUndone(undone.slice(1));
    setCrop(null);
  };

  const factor = (value) => {
    if (value === 'original') return result.width / result.height;
    const [w, h] = value.split(':').map(Number);
    return h ? w / h : null;
  };
  const number = ratio ? factor(ratio) : null;
  const begin = (e, handle) => {
    if (e.button) return;
    e.preventDefault();
    e.stopPropagation();
    const box = view.current.getBoundingClientRect();
    const scale = result.width / box.width;
    let rect = crop;
    let grip = handle;
    if (!handle) {
      rect = { x: clamp((e.clientX - box.left) * scale, 0, result.width - 1), y: clamp((e.clientY - box.top) * scale, 0, result.height - 1), width: 0, height: 0 };
      grip = 'new';
    }
    drag.current = { x: e.clientX, y: e.clientY, rect, grip, scale };
    frame.current.setPointerCapture(e.pointerId);
    if (handle === 'move') frame.current.querySelector('.cl-crop')?.focus();
  };
  const onMove = (e) => {
    if (!drag.current) return;
    const { x, y, rect, grip, scale } = drag.current;
    const dx = (e.clientX - x) * scale;
    const dy = (e.clientY - y) * scale;
    if (grip !== 'new') return setCrop(dragCrop(rect, grip, dx, dy, result, number));
    // A click without a drag keeps the old selection.
    if (Math.abs(dx) < 3 && Math.abs(dy) < 3) return;
    setCrop(dragCrop(rect, `${dy < 0 ? 'n' : 's'}${dx < 0 ? 'w' : 'e'}`, dx, dy, result, number));
  };
  const nudge = useLatest((e) => {
    const [dx, dy] = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key] ?? [];
    if (dx === undefined) return;
    e.preventDefault();
    const by = e.shiftKey ? 10 : 1;
    setCrop(dragCrop(crop, 'move', dx * by, dy * by, result));
  });
  const resize = (key, value) => {
    if (!value) return;
    const next = { ...crop, [key]: value };
    if (number) next[key === 'width' ? 'height' : 'width'] = key === 'width' ? value / number : value * number;
    if (next.width > result.width || next.height > result.height) return;
    setCrop({ ...next, x: Math.min(next.x, result.width - next.width), y: Math.min(next.y, result.height - next.height) });
  };

  const save = async () => {
    setBusy(true);
    setProblem(null);
    try {
      const file = await new Promise((resolve, reject) => {
        result.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('empty'))), type ?? typeOf(src), quality);
      });
      await onSave(file, { width: result.width, height: result.height });
    } catch (error) {
      setProblem(error?.name === 'SecurityError' ? t.imageProtected : t.imageNotSaved);
    }
    setBusy(false);
  };

  if (!image) return problem ? <Notice type="error">{problem}</Notice> : <Spinner size={32} />;
  const whole = crop && roundCrop(crop, result);
  const percent = (value, of) => `${(value / of) * 100}%`;
  const tool = (icon, label, onClick, more) => <Button icon={icon} aria-label={label} title={label} onClick={onClick} {...more} />;
  return (
    <div className={cx('cl-image-editor', className)} {...rest}>
      <div className="cl-image-tools" role="group" aria-label={t.toolbar}>
        <Button icon="image-crop" pressed={Boolean(crop)} onClick={() => setCrop(crop ? null : fitRatio(result.width, result.height, number))}>
          {t.crop}
        </Button>
        {tool('image-rotate-left', t.rotateLeft, () => add({ type: 'rotate', by: -90 }))}
        {tool('image-rotate-right', t.rotateRight, () => add({ type: 'rotate', by: 90 }))}
        {tool('image-flip-vertical', t.flipVertical, () => add({ type: 'flip', axis: 'y' }))}
        {tool('image-flip-horizontal', t.flipHorizontal, () => add({ type: 'flip', axis: 'x' }))}
        {tool('undo', t.editor.undo, undo, { disabled: !steps.length })}
        {tool('redo', t.editor.redo, redo, { disabled: !undone.length })}
      </div>
      <div className="cl-image-stage">
        <div
          ref={frame}
          className={cx('cl-image-frame', crop && 'is-cropping')}
          onPointerDown={(e) => crop && begin(e)}
          onPointerMove={onMove}
          onPointerUp={() => {
            drag.current = null;
          }}
          onPointerCancel={() => {
            drag.current = null;
          }}
        >
          <canvas ref={view} role="img" aria-label={t.preview} />
          {crop && (
            <div
              className="cl-crop"
              role="group"
              tabIndex={0}
              aria-label={`${t.cropArea}: ${whole.width} × ${whole.height}`}
              style={{ left: percent(crop.x, result.width), top: percent(crop.y, result.height), width: percent(crop.width, result.width), height: percent(crop.height, result.height) }}
              onPointerDown={(e) => begin(e, 'move')}
              onKeyDown={(e) => nudge.current(e)}
            >
              {[...CORNERS, ...(number ? [] : EDGES)].map((handle) => (
                <span key={handle} className={`cl-crop-handle is-${handle}`} onPointerDown={(e) => begin(e, handle)} />
              ))}
            </div>
          )}
        </div>
      </div>
      <aside>
        {crop ? (
          <>
            <h3>{t.crop}</h3>
            <Field label={t.aspectRatio}>
              <Select
                value={ratio}
                onChange={(value) => {
                  setRatio(value);
                  if (value) setCrop(fitRatio(result.width, result.height, factor(value)));
                }}
                options={[{ value: '', label: t.freeRatio }, { value: 'original', label: t.originalRatio }, ...RATIOS]}
              />
            </Field>
            <div className="cl-image-size">
              <Field label={t.width}>
                <NumberInput value={whole.width} min={1} max={result.width} onChange={(value) => resize('width', value)} />
              </Field>
              <Field label={t.height}>
                <NumberInput value={whole.height} min={1} max={result.height} onChange={(value) => resize('height', value)} />
              </Field>
            </div>
            <Button onClick={() => add({ type: 'crop', ...whole })}>{t.applyCrop}</Button>
          </>
        ) : (
          <>
            <h3>{t.scaleImage}</h3>
            <p className="cl-help">{t.originalSize(image.naturalWidth, image.naturalHeight)}</p>
            {size && (
              <>
                <div className="cl-image-size">
                  <Field label={t.width}>
                    <NumberInput
                      value={size.width}
                      min={1}
                      max={result.width}
                      onChange={(width) => width && setSize({ width, height: Math.max(1, Math.round((width * result.height) / result.width)) })}
                    />
                  </Field>
                  <Field label={t.height}>
                    <NumberInput
                      value={size.height}
                      min={1}
                      max={result.height}
                      onChange={(height) => height && setSize({ height, width: Math.max(1, Math.round((height * result.width) / result.height)) })}
                    />
                  </Field>
                </div>
                <Button disabled={size.width === result.width && size.height === result.height} onClick={() => add({ type: 'scale', ...size })}>
                  {t.scale}
                </Button>
              </>
            )}
          </>
        )}
        {problem && <Notice type="error">{problem}</Notice>}
        <div className="cl-image-save">
          <Button variant="primary" busy={busy} disabled={!steps.length || Boolean(crop)} onClick={save}>
            {t.saveImage}
          </Button>
          {onCancel && <Button onClick={() => onCancel()}>{t.cancel}</Button>}
        </div>
      </aside>
    </div>
  );
}
