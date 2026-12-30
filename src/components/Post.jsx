import { useMemo, useState } from 'react';
import { useStrings } from '../lib/hooks.js';
import { sanitizeHTML } from '../lib/sanitize.js';
import { cx, formatDate, fromISODate, slugify } from '../lib/utils.js';
import { Button } from './Button.jsx';
import { DateInput } from './Calendar.jsx';
import { MetaList } from './DataDisplay.jsx';
import { Select, TextInput } from './Inputs.jsx';
import { PostBox } from './Layout.jsx';

/**
 * The large title field of the edit screen.
 * @param {string} [props.value] - Title
 * @param {(value: string) => void} [props.onChange] - Receives the title
 */
export function TitleInput({ onChange, className, ...rest }) {
  const t = useStrings();
  return (
    <input
      type="text"
      className={cx('cl-input cl-title-input', className)}
      placeholder={t.addTitle}
      aria-label={t.title}
      autoComplete="off"
      onChange={(e) => onChange?.(e.target.value, e)}
      {...rest}
    />
  );
}

/**
 * The permalink line under the title with an inline slug editor.
 * @param {string} props.base - Address up to the slug, e.g. `https://example.com/`
 * @param {string} props.slug - Current slug
 * @param {(slug: string) => void} props.onChange - Receives the cleaned slug
 * @param {Function} [props.onOpen] - Called when the address is clicked
 */
export function Permalink({ base, slug, onChange, onOpen, className, ...rest }) {
  const t = useStrings();
  const [draft, setDraft] = useState(null);
  const save = () => {
    onChange(slugify(draft, t.code) || slug);
    setDraft(null);
  };
  return (
    <div className={cx('cl-permalink', className)} {...rest}>
      <strong>{t.permalink}</strong>{' '}
      {draft === null ? (
        <>
          <Button variant="link" onClick={onOpen}>
            {base}
            {slug}/
          </Button>
          <Button size="small" onClick={() => setDraft(slug)}>
            {t.edit}
          </Button>
        </>
      ) : (
        <>
          <span>{base}</span>
          <TextInput
            autoFocus
            width="small"
            aria-label={t.slug}
            value={draft}
            onChange={setDraft}
            onFocus={(e) => e.target.select()}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                save();
              }
              if (e.key === 'Escape') setDraft(null);
            }}
          />
          <Button size="small" onClick={save}>
            {t.ok}
          </Button>
          <Button variant="link" onClick={() => setDraft(null)}>
            {t.cancel}
          </Button>
        </>
      )}
    </div>
  );
}

/**
 * The "Publish" box: status, visibility, date and the save buttons.
 * @param {'draft'|'pending'|'published'} props.status - Saved status
 * @param {(status: 'draft'|'published') => void} props.onSave - Save Draft and Publish both end up here
 * @param {'public'|'password'|'private'} [props.visibility='public'] - Who can read it
 * @param {(visibility: string) => void} [props.onVisibilityChange] - Makes the visibility editable
 * @param {string|null} [props.date] - Publish day as `YYYY-MM-DD`; `null` means immediately
 * @param {(date: string|null) => void} [props.onDateChange] - Makes the date editable
 * @param {Function} [props.onPreview] - Shows the Preview button
 * @param {Function} [props.onTrash] - Shows the trash link
 * @param {boolean} [props.busy] - Shows progress on the main button
 * @param {('public'|'password'|'private')[]} [props.visibilities=['public', 'private']] - Choices for the visibility
 */
export function PublishBox({
  status,
  onSave,
  visibility = 'public',
  onVisibilityChange,
  visibilities = ['public', 'private'],
  date = null,
  onDateChange,
  onPreview,
  onTrash,
  busy,
  children,
  ...rest
}) {
  const t = useStrings();
  const [editing, setEditing] = useState(null);
  const [draft, setDraft] = useState(null);
  const published = status === 'published';
  const edit = (what, value) => (
    <Button
      variant="link"
      aria-label={`${t.edit}: ${what === 'date' ? t.publishOn : t.visibility}`}
      onClick={() => {
        setEditing(what);
        setDraft(value);
      }}
    >
      {t.edit}
    </Button>
  );
  const finish = (save) => (
    <>
      <Button size="small" onClick={() => (setEditing(null), save(draft))}>
        {t.ok}
      </Button>
      <Button variant="link" onClick={() => setEditing(null)}>
        {t.cancel}
      </Button>
    </>
  );
  return (
    <PostBox
      title={t.publish}
      footer={
        <>
          {onTrash ? (
            <Button variant="link-danger" onClick={onTrash}>
              {t.moveToTrash}
            </Button>
          ) : (
            <span />
          )}
          <Button variant="primary" size="large" busy={busy} onClick={() => onSave('published')}>
            {published ? t.update : t.publish}
          </Button>
        </>
      }
      {...rest}
    >
      <div className="cl-between">
        <Button disabled={busy} onClick={() => onSave('draft')}>
          {published ? t.switchToDraft : t.saveDraft}
        </Button>
        {onPreview && <Button onClick={onPreview}>{t.preview}</Button>}
      </div>
      <MetaList
        items={[
          { icon: 'post-status', label: t.status, value: t.statuses[status] },
          {
            icon: 'visibility',
            label: t.visibility,
            value: t.visibilities[visibility],
            action: onVisibilityChange && editing !== 'visibility' && edit('visibility', visibility),
          },
        ]}
      />
      {editing === 'visibility' && (
        <div className="cl-inline-edit">
          <Select
            aria-label={t.visibility}
            value={draft}
            onChange={setDraft}
            options={visibilities.map((v) => ({ value: v, label: t.visibilities[v] }))}
          />
          {finish(onVisibilityChange)}
        </div>
      )}
      {/* A published post without a date: "Published on: immediately" would make no sense. */}
      {(!published || date || onDateChange) && (
        <MetaList
          items={[
            {
              icon: 'calendar',
              label: published ? t.publishedOn : t.publishOn,
              value: date ? formatDate(fromISODate(date), t.code) : published ? '—' : t.immediately,
              action: onDateChange && editing !== 'date' && edit('date', date),
            },
          ]}
        />
      )}
      {editing === 'date' && (
        <div className="cl-inline-edit">
          <DateInput value={draft} onChange={setDraft} placeholder={t.immediately} />
          {finish(onDateChange)}
        </div>
      )}
      {children}
    </PostBox>
  );
}

/**
 * Renders a post the way a reader sees it. The HTML is sanitized first.
 * @param {string} [props.title] - Heading
 * @param {string} props.html - Post content
 */
export function Article({ title, html, className, ...rest }) {
  const clean = useMemo(() => ({ __html: sanitizeHTML(html) }), [html]);
  return (
    <article className={cx('cl-article', className)} {...rest}>
      {title && <h1>{title}</h1>}
      <div className="cl-content" dangerouslySetInnerHTML={clean} />
    </article>
  );
}
