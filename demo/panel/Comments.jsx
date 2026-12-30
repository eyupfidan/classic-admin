import { useState } from 'react';
import {
  Button,
  Card,
  CommentItem,
  EmptyState,
  Field,
  FilterLinks,
  SearchBox,
  slugify,
  Textarea,
  useConfirm,
  useStrings,
  useToast,
} from '../../src/index.js';
import { useL, useLang } from '../i18n.js';

export function Comments({ db, save }) {
  const L = useL();
  const lang = useLang();
  const t = useStrings();
  const toast = useToast();
  const confirm = useConfirm();
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [replying, setReplying] = useState(null);
  const [reply, setReply] = useState('');

  const matches = (comment, f) => (f === 'all' ? ['pending', 'approved'].includes(comment.state) : comment.state === f);
  const count = (f) => db.comments.filter((c) => matches(c, f)).length;
  const words = slugify(query, lang);
  const shown = db.comments
    .filter((c) => matches(c, filter) && slugify(`${c.author} ${c.text}`, lang).includes(words))
    .sort((a, b) => new Date(b.date) - new Date(a.date));
  const post = (id) => db.items.find((item) => item.id === id)?.title ?? '—';

  const move = (comment, state, text) => {
    const before = db;
    if (!save({ ...db, comments: db.comments.map((c) => (c.id === comment.id ? { ...c, state } : c)) })) return;
    toast(text, { action: { label: L('Undo', 'Geri al'), onClick: () => save(before) } });
  };
  const remove = async (comment) => {
    const yes = await confirm({
      title: L('Delete permanently?', 'Kalıcı olarak silinsin mi?'),
      text: L('This cannot be undone.', 'Bu işlem geri alınamaz.'),
      confirmLabel: L('Delete', 'Sil'),
      danger: true,
    });
    if (yes) save({ ...db, comments: db.comments.filter((c) => c.id !== comment.id) });
  };
  const send = (e, comment) => {
    e.preventDefault();
    if (!reply.trim()) return;
    const answer = { id: Date.now(), author: db.author, date: new Date().toISOString(), state: 'approved', post: comment.post, text: reply.trim() };
    // Answering a waiting comment approves it, as in WordPress.
    const comments = db.comments.map((c) => (c.id === comment.id ? { ...c, state: 'approved' } : c));
    if (!save({ ...db, comments: [...comments, answer] })) return;
    setReplying(null);
    toast(L('Reply added.', 'Yanıt eklendi.'), { type: 'success' });
  };

  const actions = (comment) => {
    const approve = { label: L('Approve', 'Onayla'), onClick: () => move(comment, 'approved', L('Comment approved.', 'Yorum onaylandı.')) };
    if (comment.state === 'spam' || comment.state === 'trash') {
      return [
        { label: L('Restore', 'Geri yükle'), onClick: () => move(comment, 'pending', L('Comment restored.', 'Yorum geri yüklendi.')) },
        { label: L('Delete Permanently', 'Kalıcı olarak sil'), danger: true, onClick: () => remove(comment) },
      ];
    }
    return [
      comment.state === 'pending'
        ? approve
        : { label: L('Unapprove', 'Onayı kaldır'), onClick: () => move(comment, 'pending', L('Approval removed.', 'Onay kaldırıldı.')) },
      {
        label: L('Reply', 'Yanıtla'),
        onClick: () => {
          setReply('');
          setReplying(comment.id);
        },
      },
      { label: 'Spam', danger: true, onClick: () => move(comment, 'spam', L('Marked as spam.', 'Spam olarak işaretlendi.')) },
      { label: L('Trash', 'Çöpe taşı'), danger: true, onClick: () => move(comment, 'trash', L('Moved to Trash.', 'Çöpe taşındı.')) },
    ];
  };

  return (
    <>
      <div className="panel-tools">
        <FilterLinks
          value={filter}
          onChange={setFilter}
          items={[
            { id: 'all', label: L('All', 'Tümü'), count: count('all') },
            { id: 'pending', label: L('Pending', 'Bekleyen'), count: count('pending') },
            { id: 'approved', label: L('Approved', 'Onaylı'), count: count('approved') },
            { id: 'spam', label: 'Spam', count: count('spam') },
            { id: 'trash', label: L('Trash', 'Çöp'), count: count('trash') },
          ]}
        />
        <SearchBox onSearch={setQuery} />
      </div>
      {shown.length ? (
        <Card className="panel-comments">
          {shown.map((comment) => (
            <div key={comment.id}>
              <CommentItem author={comment.author} date={comment.date} pending={comment.state === 'pending'} pendingLabel={L('Pending', 'Bekliyor')} actions={actions(comment)}>
                <p>{comment.text}</p>
                <p className="cl-help">
                  {L('In response to:', 'Yanıtlanan yazı:')} {post(comment.post)}
                </p>
              </CommentItem>
              {replying === comment.id && (
                <form className="panel-reply" onSubmit={(e) => send(e, comment)}>
                  <Field label={L(`Reply to ${comment.author}`, `Yanıt: ${comment.author}`)}>
                    <Textarea rows={3} value={reply} onChange={setReply} autoFocus />
                  </Field>
                  <Button type="submit" variant="primary">
                    {L('Reply', 'Yanıtla')}
                  </Button>{' '}
                  <Button onClick={() => setReplying(null)}>{t.cancel}</Button>
                </form>
              )}
            </div>
          ))}
        </Card>
      ) : (
        <EmptyState icon="admin-comments" title={L('No comments found.', 'Yorum bulunamadı.')} />
      )}
    </>
  );
}
