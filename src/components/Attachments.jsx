import { useEffect, useState } from 'react';
import { useStrings } from '../lib/hooks.js';
import { useLanes, moveBetween } from '../lib/lanes.js';
import { cx, formatBytes, formatDate } from '../lib/utils.js';
import { Button } from './Button.jsx';
import { Field } from './Field.jsx';
import { FileDrop } from './FileDrop.jsx';
import { Icon } from './Icon.jsx';
import { Select, Textarea, TextInput } from './Inputs.jsx';
import { MediaGrid } from './Media.jsx';
import { Modal } from './Modal.jsx';

/**
 * Details of one file from the media library, with fields that save while typing and arrows to the next file.
 * @param {{id, src, alt, title, caption, description, type, size, width, height, date}|null} props.item - The file; `null` closes the dialog
 * @param {Function} props.onClose - Called when it should close
 * @param {(patch: {alt, title, caption, description}) => void} [props.onChange] - Receives the changed field; without it the texts are read-only
 * @param {Function} [props.onDelete] - Shows "Delete permanently"
 * @param {Function} [props.onEdit] - Shows "Edit Image"; open an `ImageEditor`
 * @param {Function} [props.onPrevious] - Goes to the previous file; leave out at the first one
 * @param {Function} [props.onNext] - Goes to the next file; leave out at the last one
 */
export function AttachmentDetails({ item, onClose, onChange, onDelete, onEdit, onPrevious, onNext, className, ...rest }) {
  const t = useStrings();
  const [copied, setCopied] = useState(false);
  useEffect(() => setCopied(false), [item?.id]);
  if (!item) return null;
  const facts = [
    [t.fileType, item.type],
    [t.uploadedOn, item.date && formatDate(item.date, t.code)],
    [t.fileSize, item.size && formatBytes(item.size)],
    [t.dimensions, item.width && `${item.width} × ${item.height}`],
  ].filter(([, value]) => value);
  const field = (key) => ({ value: item[key] ?? '', readOnly: !onChange, onChange: (value) => onChange?.({ [key]: value }) });
  return (
    <Modal
      open
      onClose={onClose}
      size="large"
      title={t.attachmentDetails}
      className={cx('cl-attachment-modal', className)}
      onKeyDown={(e) => {
        if (e.target.closest('input, textarea, select')) return;
        const go = { ArrowLeft: t.dir === 'rtl' ? onNext : onPrevious, ArrowRight: t.dir === 'rtl' ? onPrevious : onNext }[e.key];
        go?.();
      }}
      {...rest}
    >
      <div className="cl-attachment">
        <div className="cl-attachment-view">
          <img src={item.src} alt={item.alt} />
          <div>
            <Button icon="arrow-left-alt2" aria-label={t.previousFile} disabled={!onPrevious} onClick={() => onPrevious()} />
            {onEdit && <Button onClick={() => onEdit()}>{t.editImage}</Button>}
            <Button icon="arrow-right-alt2" aria-label={t.nextFile} disabled={!onNext} onClick={() => onNext()} />
          </div>
        </div>
        <aside>
          {facts.length > 0 && (
            <dl>
              {facts.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          )}
          <Field label={t.altText}>
            <TextInput width="full" {...field('alt')} />
          </Field>
          <Field label={t.title}>
            <TextInput width="full" {...field('title')} />
          </Field>
          <Field label={t.caption}>
            <Textarea rows={2} {...field('caption')} />
          </Field>
          <Field label={t.description}>
            <Textarea rows={3} {...field('description')} />
          </Field>
          {!item.src.startsWith('data:') && (
            <div>
              <Field label={t.fileUrl}>
                <TextInput width="full" readOnly value={new URL(item.src, document.baseURI).href} onFocus={(e) => e.target.select()} />
              </Field>
              <Button
                size="small"
                style={{ marginTop: 6 }}
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(new URL(item.src, document.baseURI).href);
                    setCopied(true);
                  } catch {
                    // The address above can still be copied by hand.
                  }
                }}
              >
                <span aria-live="polite">{copied ? t.copied : t.copyUrl}</span>
              </Button>
            </div>
          )}
          {onDelete && (
            <p>
              <Button variant="link-danger" onClick={() => onDelete()}>
                {t.deletePermanently}
              </Button>
            </p>
          )}
        </aside>
      </div>
    </Modal>
  );
}

/**
 * Creates a gallery in two steps: choose the pictures, then sort them, add captions and set the columns.
 * Pass the result to `galleryHTML()` to insert it into the editor.
 * @param {boolean} props.open - Whether it is shown
 * @param {Function} props.onClose - Called when it should close
 * @param {object[]} props.items - Files, see `MediaGrid`
 * @param {(items, columns: number) => void} props.onInsert - Receives the sorted files with their `caption`, and the number of columns
 * @param {(files: File[]) => void} [props.onUpload] - Shows the upload area
 * @param {number} [props.maxSize] - Largest upload in bytes
 */
export function GalleryPicker({ open, onClose, items, onInsert, onUpload, maxSize }) {
  const t = useStrings();
  const [step, setStep] = useState('choose');
  const [ids, setIds] = useState([]);
  const [captions, setCaptions] = useState({});
  const [columns, setColumns] = useState('3');
  const chosen = ids.map((id) => items.find((item) => item.id === id)).filter(Boolean);
  const move = (from, to) => setIds(moveBetween({ all: ids }, { lane: 'all', index: from }, { lane: 'all', index: to }).all);
  const dnd = useLanes((from, to) => move(from.index, to.index));
  const close = () => {
    setStep('choose');
    setIds([]);
    setCaptions({});
    onClose();
  };
  const arranging = step === 'arrange' && chosen.length > 0;
  return (
    <Modal
      open={open}
      onClose={close}
      size="large"
      title={arranging ? t.editGallery : t.createGallery}
      footer={
        arranging ? (
          <>
            <Button size="large" onClick={() => setStep('choose')}>
              {t.back}
            </Button>
            <Button
              variant="primary"
              size="large"
              onClick={() => {
                const result = chosen.map((item) => ({ ...item, caption: (captions[item.id] ?? item.caption ?? '').trim() }));
                close();
                // The editor behind is inert until the dialog is gone.
                setTimeout(() => onInsert(result, Number(columns)));
              }}
            >
              {t.insertGallery}
            </Button>
          </>
        ) : (
          <Button variant="primary" size="large" disabled={!chosen.length} onClick={() => setStep('arrange')}>
            {t.createNewGallery}
          </Button>
        )
      }
    >
      {arranging ? (
        <div className="cl-gallery-edit">
          <Field label={t.columns}>
            <Select value={columns} onChange={setColumns} options={['1', '2', '3', '4', '5', '6']} />
          </Field>
          <ul {...dnd.lane('all', chosen.length)}>
            {chosen.map((item, i) => {
              const name = item.title ?? item.alt;
              return (
                <li
                  key={item.id}
                  className={cx(dnd.drag?.index === i && 'is-dragged', dnd.target?.index === i && 'is-target', dnd.target?.index === chosen.length && i === chosen.length - 1 && 'is-target-end')}
                  {...dnd.item('all', i)}
                >
                  <img src={item.src} alt={item.alt ?? ''} {...dnd.handle({ lane: 'all', index: i }, name)} />
                  <TextInput
                    width="full"
                    aria-label={`${t.caption}: ${name}`}
                    placeholder={t.caption}
                    value={captions[item.id] ?? item.caption ?? ''}
                    onChange={(value) => setCaptions({ ...captions, [item.id]: value })}
                  />
                  <span className="cl-sortable-buttons">
                    <button type="button" disabled={i === 0} aria-label={`${t.moveUp}: ${name}`} onClick={() => move(i, i - 1)}>
                      <Icon name="arrow-up-alt2" size={16} />
                    </button>
                    <button type="button" disabled={i === chosen.length - 1} aria-label={`${t.moveDown}: ${name}`} onClick={() => move(i, i + 2)}>
                      <Icon name="arrow-down-alt2" size={16} />
                    </button>
                    <button type="button" aria-label={t.removeItem(name)} onClick={() => setIds(ids.filter((id) => id !== item.id))}>
                      <Icon name="no-alt" />
                    </button>
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      ) : (
        <div className="cl-gallery-choose">
          {onUpload && <FileDrop accept="image/*" maxSize={maxSize} onFiles={onUpload} />}
          <MediaGrid items={items} value={ids} onChange={setIds} multiple captions={false} />
        </div>
      )}
    </Modal>
  );
}
