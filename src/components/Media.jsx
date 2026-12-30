import { useState } from 'react';
import { useControlled, useStrings } from '../lib/hooks.js';
import { cx } from '../lib/utils.js';
import { Button } from './Button.jsx';
import { Field } from './Field.jsx';
import { FileDrop } from './FileDrop.jsx';
import { Icon } from './Icon.jsx';
import { TextInput } from './Inputs.jsx';
import { Modal } from './Modal.jsx';
import { EmptyState } from './Notice.jsx';
import { Tabs } from './Tabs.jsx';

/**
 * Image tiles. Click opens a file; with `value` set, click selects it.
 * @param {{id, src, alt, title}[]} props.items - Files
 * @param {(item) => void} [props.onOpen] - Called when a tile is clicked
 * @param {any[]} [props.value] - Selected ids; turns on selection
 * @param {(ids: any[]) => void} [props.onChange] - Receives the selected ids
 * @param {boolean} [props.multiple] - Allows several selected tiles
 * @param {boolean} [props.captions=true] - Shows the text under each image
 */
export function MediaGrid({ items, onOpen, value, onChange, multiple, captions = true, className, ...rest }) {
  const t = useStrings();
  const selectable = value !== undefined;
  if (!items.length) return <EmptyState icon="format-gallery" title={t.noMedia} />;
  const click = (item) => {
    if (!selectable) return onOpen?.(item);
    const on = value.includes(item.id);
    if (!multiple) return onChange(on ? [] : [item.id]);
    return onChange(on ? value.filter((id) => id !== item.id) : [...value, item.id]);
  };
  return (
    <ul className={cx('cl-media', className)} {...rest}>
      {items.map((item) => {
        const on = selectable && value.includes(item.id);
        const name = item.title ?? item.alt;
        return (
          <li key={item.id}>
            <button type="button" aria-pressed={selectable ? on : undefined} aria-label={name} onClick={() => click(item)}>
              <img src={item.src} alt="" loading="lazy" />
              {captions && <span>{name}</span>}
              {on && <Icon name="yes" className="cl-media-check" />}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * The media dialog: upload tab, library tab and details of the selected file.
 * @param {boolean} props.open - Whether it is shown
 * @param {Function} props.onClose - Called when it should close
 * @param {object[]} props.items - Files, see `MediaGrid`
 * @param {(item) => void} props.onSelect - Receives the chosen file, with the edited `alt`
 * @param {(files: File[]) => void} [props.onUpload] - Adds the upload tab
 * @param {string} [props.title] - Heading
 * @param {string} [props.selectLabel] - Text of the main button
 * @param {string} [props.accept='image/*'] - Allowed types for uploads
 * @param {number} [props.maxSize] - Largest upload in bytes
 */
export function MediaPicker({ open, onClose, items, onSelect, onUpload, accept = 'image/*', maxSize, title, selectLabel }) {
  const t = useStrings();
  const [tab, setTab] = useState('library');
  const [picked, setPicked] = useState([]);
  const [alt, setAlt] = useState('');
  const file = items.find((item) => item.id === picked[0]);
  const close = () => {
    setPicked([]);
    setTab('library');
    onClose();
  };
  const choose = (ids) => {
    setPicked(ids);
    setAlt(items.find((item) => item.id === ids[0])?.alt ?? '');
  };
  const library = {
    id: 'library',
    label: t.mediaLibrary,
    content: (
      <div className="cl-picker">
        <MediaGrid items={items} value={picked} onChange={choose} captions={false} />
        <aside>
          {file && (
            <>
              <h3>{t.attachmentDetails}</h3>
              <img src={file.src} alt="" />
              <p>{file.title}</p>
              <Field label={t.altText}>
                <TextInput width="full" value={alt} onChange={setAlt} />
              </Field>
            </>
          )}
        </aside>
      </div>
    ),
  };
  const upload = {
    id: 'upload',
    label: t.uploadFiles,
    content: (
      <FileDrop
        accept={accept}
        maxSize={maxSize}
        onFiles={(files) => {
          onUpload(files);
          setTab('library');
        }}
      />
    ),
  };
  return (
    <Modal
      open={open}
      onClose={close}
      size="large"
      className="cl-picker-modal"
      title={title ?? t.mediaLibrary}
      footer={
        <Button
          variant="primary"
          size="large"
          disabled={!file}
          onClick={() => {
            close();
            // The page behind is inert until the dialog is gone, so an editor could not take focus yet.
            setTimeout(() => onSelect({ ...file, alt }));
          }}
        >
          {selectLabel ?? t.selectImage}
        </Button>
      }
    >
      <Tabs label={title ?? t.mediaLibrary} value={tab} onChange={setTab} tabs={onUpload ? [upload, library] : [library]} />
    </Modal>
  );
}

/**
 * Content of the "Featured image" box.
 * @param {{src, alt}} [props.image] - Current image
 * @param {Function} props.onPick - Opens your media picker
 * @param {Function} props.onRemove - Clears the image
 */
export function FeaturedImage({ image, onPick, onRemove, className, ...rest }) {
  const t = useStrings();
  return (
    <div className={cx('cl-featured', className)} {...rest}>
      {image ? (
        <>
          <button type="button" onClick={onPick} aria-label={t.replaceImage}>
            <img src={image.src} alt={image.alt} />
          </button>
          <p className="cl-help">{t.replaceImage}</p>
          <Button variant="link-danger" onClick={onRemove}>
            {t.removeFeaturedImage}
          </Button>
        </>
      ) : (
        <Button variant="link" onClick={onPick}>
          {t.setFeaturedImage}
        </Button>
      )}
    </div>
  );
}

/**
 * The scrolling checkbox box with "All" and "Most Used" tabs and an add form.
 * @param {(string|{value, label, depth})[]} props.options - Categories; `depth` indents children
 * @param {string[]} [props.value] - Checked values
 * @param {(value: string[]) => void} [props.onChange] - Receives the checked values
 * @param {string[]} [props.popular] - Values for the "Most Used" tab
 * @param {(name: string) => void} [props.onCreate] - Shows the "Add New Category" form
 * @param {string[]} [props.defaultValue=[]] - Initial values when uncontrolled
 */
export function CategoryBox({ options, value, defaultValue = [], onChange, popular, onCreate, className, ...rest }) {
  const t = useStrings();
  const [checked, setChecked] = useControlled(value, defaultValue, onChange);
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');
  const all = options.map((o) => (typeof o === 'object' ? { label: o.value, ...o } : { value: o, label: o }));
  const list = (items) => (
    <div className="cl-category-list">
      {items.map((o) => (
        <label className="cl-choice" key={o.value} style={{ '--cl-depth': o.depth ?? 0 }}>
          <input
            type="checkbox"
            className="cl-checkbox"
            checked={checked.includes(o.value)}
            onChange={(e) => setChecked(e.target.checked ? [...checked, o.value] : checked.filter((v) => v !== o.value))}
          />
          <span>{o.label}</span>
        </label>
      ))}
    </div>
  );
  return (
    <div className={cx('cl-categories', className)} {...rest}>
      {popular ? (
        <Tabs
          variant="box"
          tabs={[
            { id: 'all', label: t.allCategories, content: list(all) },
            {
              id: 'popular',
              label: t.mostUsed,
              content: list(popular.map((v) => all.find((o) => o.value === v)).filter(Boolean).map((o) => ({ ...o, depth: 0 }))),
            },
          ]}
        />
      ) : (
        list(all)
      )}
      {onCreate && (
        <Button variant="link" aria-expanded={adding} onClick={() => setAdding(!adding)}>
          {t.addNewCategory}
        </Button>
      )}
      {adding && (
        <form
          className="cl-search"
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim()) return;
            onCreate(name.trim());
            setName('');
            setAdding(false);
          }}
        >
          <TextInput autoFocus aria-label={t.newCategoryName} value={name} onChange={setName} />
          <Button type="submit">{t.add}</Button>
        </form>
      )}
    </div>
  );
}
