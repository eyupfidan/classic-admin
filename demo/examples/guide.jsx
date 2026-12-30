import { useState } from 'react';
import {
  Badge,
  Button,
  Checkbox,
  ClassicEditor,
  EditorLayout,
  Field,
  FilterLinks,
  ListTable,
  Notice,
  PublishBox,
  Select,
  SettingsTable,
  TextInput,
  TitleInput,
  useConfirm,
  useToast,
} from '../../src/index.js';
import { useL } from '../i18n.js';

export function SettingsForm() {
  const L = useL();
  const toast = useToast();
  const [site, setSite] = useState({ title: '', role: 'author', signup: false });
  const [error, setError] = useState('');
  const change = (key) => (value) => setSite({ ...site, [key]: value });
  const submit = (event) => {
    event.preventDefault();
    if (!site.title.trim()) return setError(L('Enter a site title.', 'Site başlığını yazın.'));
    setError('');
    toast(L('Settings saved.', 'Ayarlar kaydedildi.'), { type: 'success' });
  };
  return (
    <form onSubmit={submit} noValidate>
      <SettingsTable>
        <Field label={L('Site Title', 'Site başlığı')} error={error} required>
          <TextInput value={site.title} onChange={change('title')} />
        </Field>
        <Field label={L('New User Role', 'Yeni kullanıcı rolü')}>
          <Select
            value={site.role}
            onChange={change('role')}
            options={[
              { value: 'author', label: L('Author', 'Yazar') },
              { value: 'editor', label: L('Editor', 'Editör') },
            ]}
          />
        </Field>
        <Field label={L('Membership', 'Üyelik')} group>
          <Checkbox label={L('Anyone can register', 'Herkes kaydolabilir')} checked={site.signup} onChange={change('signup')} />
        </Field>
      </SettingsTable>
      <Button type="submit" variant="primary">
        {L('Save Changes', 'Değişiklikleri kaydet')}
      </Button>
    </form>
  );
}

export function PostList() {
  const L = useL();
  const confirm = useConfirm();
  const [filter, setFilter] = useState('all');
  const [posts, setPosts] = useState([
    { id: 1, title: L('Sunrise in Cappadocia', 'Kapadokya’da gün doğumu'), status: 'published' },
    { id: 2, title: L('Packing list', 'Çanta listesi'), status: 'draft' },
    { id: 3, title: L('Three days in Assos', 'Assos’ta üç gün'), status: 'published' },
  ]);
  const only = (status) => posts.filter((post) => status === 'all' || post.status === status);
  const remove = async (ids) => {
    const yes = await confirm({
      title: L('Delete the selected posts?', 'Seçilen yazılar silinsin mi?'),
      confirmLabel: L('Delete', 'Sil'),
      danger: true,
    });
    if (yes) setPosts(posts.filter((post) => !ids.includes(post.id)));
  };
  return (
    <>
      <FilterLinks
        value={filter}
        onChange={setFilter}
        items={[
          { id: 'all', label: L('All', 'Tümü'), count: only('all').length },
          { id: 'published', label: L('Published', 'Yayımlanmış'), count: only('published').length },
          { id: 'draft', label: L('Drafts', 'Taslaklar'), count: only('draft').length },
        ]}
      />
      <ListTable
        rows={only(filter)}
        pageSize={20}
        empty={L('No posts found.', 'Yazı bulunamadı.')}
        columns={[
          { key: 'title', label: L('Title', 'Başlık'), sortable: true },
          {
            key: 'status',
            label: L('Status', 'Durum'),
            render: (post) => <Badge>{post.status === 'draft' ? L('Draft', 'Taslak') : L('Published', 'Yayımlandı')}</Badge>,
          },
        ]}
        rowActions={(post) => [{ label: L('Delete', 'Sil'), danger: true, onClick: () => remove([post.id]) }]}
        bulkActions={[{ value: 'delete', label: L('Delete', 'Sil') }]}
        onBulkAction={(action, ids) => remove(ids)}
      />
    </>
  );
}

export function EditScreen() {
  const L = useL();
  const toast = useToast();
  const [post, setPost] = useState({ title: '', body: '', status: 'draft' });
  const save = (status) => {
    setPost({ ...post, status });
    toast(status === 'draft' ? L('Draft saved.', 'Taslak kaydedildi.') : L('Post published.', 'Yazı yayımlandı.'), { type: 'success' });
  };
  return (
    <EditorLayout sidebar={<PublishBox status={post.status} onSave={save} />}>
      <TitleInput value={post.title} onChange={(title) => setPost({ ...post, title })} />
      <ClassicEditor height={200} value={post.body} onChange={(body) => setPost({ ...post, body })} />
    </EditorLayout>
  );
}

export function EmptyTrash() {
  const L = useL();
  const toast = useToast();
  const confirm = useConfirm();
  const empty = async () => {
    const yes = await confirm({
      title: L('Empty the Trash?', 'Çöp boşaltılsın mı?'),
      text: L('This cannot be undone.', 'Bu işlem geri alınamaz.'),
      confirmLabel: L('Empty Trash', 'Çöpü boşalt'),
      danger: true,
    });
    if (yes) toast(L('Trash emptied.', 'Çöp boşaltıldı.'), { type: 'success' });
  };
  return (
    <>
      <Notice type="warning" dismissible>
        {L('Your site is hidden from search engines.', 'Siteniz arama motorlarına kapalı.')}
      </Notice>
      <Button onClick={empty}>{L('Empty Trash', 'Çöpü boşalt')}</Button>
    </>
  );
}
