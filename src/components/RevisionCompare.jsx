import { useMemo, useState } from 'react';
import { diffRows } from '../lib/diff.js';
import { useStrings } from '../lib/hooks.js';
import { cx, formatDate } from '../lib/utils.js';
import { Avatar } from './Badge.jsx';
import { Button } from './Button.jsx';
import { Checkbox, Select } from './Inputs.jsx';

const CONTEXT = 2;

/** Drops unchanged lines that are far from a change. */
function visibleRows(rows) {
  const near = rows.map((_, i) => rows.slice(Math.max(0, i - CONTEXT), i + CONTEXT + 1).some((row) => row.type !== 'same'));
  return rows.flatMap((row, i) => (near[i] ? [row] : near[i - 1] || i === 0 ? [{ type: 'gap' }] : []));
}

function Side({ parts, tag: Tag }) {
  return parts?.map((part, i) => (part.changed ? <Tag key={i}>{part.text}</Tag> : part.text));
}

function Diff({ label, before, after }) {
  const t = useStrings();
  const rows = useMemo(() => visibleRows(diffRows(before, after)), [before, after]);
  if (!rows.some((row) => row.type !== 'gap')) return null;
  return (
    <section>
      <h3>{label}</h3>
      <table className="cl-diff">
        <thead className="cl-sr">
          <tr>
            <th scope="col">{t.removed}</th>
            <th scope="col">{t.added}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) =>
            row.type === 'gap' ? (
              <tr key={i} className="is-gap">
                <td colSpan={2}>…</td>
              </tr>
            ) : (
              <tr key={i}>
                <td className={cx(['changed', 'removed'].includes(row.type) && 'is-removed')}>
                  <Side parts={row.before} tag="del" />
                </td>
                <td className={cx(['changed', 'added'].includes(row.type) && 'is-added')}>
                  <Side parts={row.after} tag="ins" />
                </td>
              </tr>
            ),
          )}
        </tbody>
      </table>
    </section>
  );
}

/**
 * The Revisions screen: move through the saved versions of a post, see what changed, and restore one.
 * @param {{id, date, author, avatar, autosave, ...fields}[]} props.revisions - Versions, the oldest first; the last one is the current post
 * @param {{key, label}[]} [props.fields] - Texts to compare; `title` and `content` when empty
 * @param {(revision) => void|Promise<void>} [props.onRestore] - Shows the restore button
 */
export function RevisionCompare({ revisions, fields, onRestore, className, ...rest }) {
  const t = useStrings();
  const last = revisions.length - 1;
  const [to, setTo] = useState(last);
  const [from, setFrom] = useState(last - 1);
  const [pair, setPair] = useState(false);
  const [busy, setBusy] = useState(false);
  const newer = revisions[Math.min(to, last)];
  const older = revisions[pair ? Math.min(from, last) : Math.min(to, last) - 1];
  const compared = fields ?? [
    { key: 'title', label: t.title },
    { key: 'content', label: t.content },
  ];
  if (!newer) return null;
  const when = (revision) => formatDate(revision.date, t.code, { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  const go = (index) => setTo(Math.min(last, Math.max(Math.min(1, last), index)));
  const equal = compared.every(({ key }) => (older?.[key] ?? '') === (newer[key] ?? ''));
  const options = revisions.map((revision, i) => ({ value: String(i), label: `${when(revision)} · ${revision.author}` }));

  const about = (revision, label) => (
    <div className="cl-revision">
      {revision ? (
        <>
          <Avatar name={revision.author} src={revision.avatar} size={36} aria-hidden="true" />
          <div>
            <span>{label}</span>
            <strong>{revision === revisions[last] ? t.currentRevision(revision.author) : revision.autosave ? t.autosaveBy(revision.author) : t.revisionBy(revision.author)}</strong>
            <time dateTime={revision.date}>{when(revision)}</time>
          </div>
        </>
      ) : (
        <span>{t.emptyRevision}</span>
      )}
    </div>
  );

  return (
    <div className={cx('cl-revisions', className)} {...rest}>
      <div className="cl-revisions-bar">
        {pair ? (
          <>
            <Select aria-label={t.removed} value={String(from)} options={options} onChange={(value) => setFrom(Number(value))} />
            <Select aria-label={t.added} value={String(to)} options={options} onChange={(value) => setTo(Number(value))} />
          </>
        ) : (
          <>
            <Button disabled={to <= 1} onClick={() => go(to - 1)}>
              {t.previous}
            </Button>
            <input
              type="range"
              aria-label={t.revision}
              aria-valuetext={when(newer)}
              min={Math.min(1, last)}
              max={last}
              value={to}
              disabled={last < 2}
              onChange={(e) => go(Number(e.target.value))}
            />
            <Button disabled={to >= last} onClick={() => go(to + 1)}>
              {t.next}
            </Button>
          </>
        )}
        {last > 1 && (
          <Checkbox
            label={t.compareTwo}
            checked={pair}
            onChange={(on) => {
              setFrom(Math.max(0, to - 1));
              setPair(on);
            }}
          />
        )}
      </div>
      <div className="cl-revisions-head">
        {about(older, t.removed)}
        {about(newer, t.added)}
        {onRestore && (
          <Button
            variant="primary"
            busy={busy}
            disabled={newer === revisions[last]}
            onClick={async () => {
              setBusy(true);
              try {
                await onRestore(newer);
              } finally {
                setBusy(false);
              }
            }}
          >
            {t.restoreRevision}
          </Button>
        )}
      </div>
      {equal ? (
        <p>{t.noDifference}</p>
      ) : (
        compared.map(({ key, label }) => <Diff key={key} label={label} before={older?.[key] ?? ''} after={newer[key] ?? ''} />)
      )}
    </div>
  );
}
