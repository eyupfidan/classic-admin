import { useEffect, useRef, useState } from 'react';
import {
  AdminBar,
  AdminBarItem,
  AdminMenu,
  AdminShell,
  Article,
  AttachmentDetails,
  BoxBoard,
  Button,
  Card,
  CardGrid,
  CheckboxGroup,
  EmptyState,
  Field,
  FileDrop,
  FilterLinks,
  formatDate,
  GlanceList,
  ImageEditor,
  ListTable,
  LoginScreen,
  MediaGrid,
  Modal,
  PageHeader,
  QuickEdit,
  SchemePicker,
  ScreenMeta,
  SearchBox,
  Select,
  SettingsTable,
  slugify,
  TagInput,
  TextInput,
  useConfirm,
  useStrings,
  useToast,
} from '../../src/index.js';
import { useL, useLang } from '../i18n.js';
import { Preferences } from '../Preferences.jsx';
import { Comments } from './Comments.jsx';
import { Editor } from './Editor.jsx';
import { Menus } from './Menus.jsx';
import { readImage, useStore } from './store.js';
import { Users } from './Users.jsx';

const uniq = (list) => [...new Set(list)];

function Dashboard({ db, save, go }) {
  const L = useL();
  const t = useStrings();
  const live = db.items.filter((i) => i.state !== 'trash');
  const posts = live.filter((i) => i.type === 'post').length;
  const pages = live.length - posts;
  const media = db.media.length;
  const waiting = db.comments.filter((c) => c.state === 'pending').length;
  const boxes = [
    {
      id: 'glance',
      title: L('At a Glance', 'Bir bakışta'),
      content: (
        <>
          <GlanceList
            items={[
              { icon: 'admin-post', label: L(`${posts} ${posts === 1 ? 'Post' : 'Posts'}`, `${posts} yazı`), onClick: () => go('posts') },
              { icon: 'admin-page', label: L(`${pages} ${pages === 1 ? 'Page' : 'Pages'}`, `${pages} sayfa`), onClick: () => go('pages') },
              { icon: 'admin-media', label: L(`${media} ${media === 1 ? 'Image' : 'Images'}`, `${media} görsel`), onClick: () => go('media') },
              {
                icon: 'admin-comments',
                label: L(`${waiting} ${waiting === 1 ? 'Comment' : 'Comments'} to approve`, `${waiting} yorum onay bekliyor`),
                onClick: () => go('comments'),
              },
            ]}
          />
          <Button variant="primary" style={{ marginTop: 16 }} onClick={() => go('new')}>
            {L('Add New Post', 'Yeni yazı ekle')}
          </Button>
        </>
      ),
    },
    {
      id: 'recent',
      title: L('Recently Edited', 'Son düzenlenenler'),
      content: (
        <>
          {live.slice(0, 5).map((i) => (
            <p key={i.id} style={{ marginBottom: 10 }}>
              <Button variant="link" onClick={() => go(`edit/${i.id}`)}>
                {i.title}
              </Button>{' '}
              · {t.statuses[i.state]}
            </p>
          ))}
          {!live.length && t.noItems}
        </>
      ),
    },
    {
      id: 'comments',
      title: L('Recent Comments', 'Son yorumlar'),
      content: db.comments
        .filter((c) => c.state === 'approved' || c.state === 'pending')
        .slice(-3)
        .map((c) => (
          <p key={c.id} style={{ marginBottom: 10 }}>
            <strong>{c.author}:</strong> {c.text}
          </p>
        )),
    },
  ];
  const layout = db.board ?? { columns: [['glance', 'comments'], ['recent']], closed: [], hidden: [] };
  return (
    <>
      <ScreenMeta
        tabs={[
          {
            label: L('Screen Options', 'Ekran tercihleri'),
            content: (
              <CheckboxGroup
                options={boxes.map((box) => ({ value: box.id, label: box.title }))}
                value={boxes.map((box) => box.id).filter((id) => !layout.hidden.includes(id))}
                onChange={(shown) => save({ ...db, board: { ...layout, hidden: boxes.map((box) => box.id).filter((id) => !shown.includes(id)) } })}
              />
            ),
          },
        ]}
      />
      <PageHeader title={L('Dashboard', 'Başlangıç')} />
      <BoxBoard boxes={boxes} layout={layout} onChange={(board) => save({ ...db, board })} />
    </>
  );
}

/** Quick edit for one post, bulk edit for several. */
function EntryForm({ entries, db, save, close }) {
  const L = useL();
  const lang = useLang();
  const t = useStrings();
  const toast = useToast();
  const [entry] = entries;
  const single = entries.length === 1;
  const [form, setForm] = useState(
    single ? { title: entry.title, slug: entry.slug, state: entry.state, cats: entry.cats, tags: entry.tags } : { state: '', cats: [], tags: [] },
  );
  const field = (key) => ({ value: form[key], onChange: (value) => setForm({ ...form, [key]: value }) });
  const [error, setError] = useState(null);
  const states = ['published', 'draft'].map((value) => ({ value, label: t.statuses[value] }));
  const store = () => {
    if (single && !form.title.trim()) return setError(L('Enter a title.', 'Bir başlık yazın.'));
    const ids = entries.map((i) => i.id);
    const change = (i) =>
      single
        ? { ...i, ...form, title: form.title.trim(), slug: slugify(form.slug || form.title, lang) }
        : { ...i, state: form.state || i.state, cats: uniq([...i.cats, ...form.cats]), tags: uniq([...i.tags, ...form.tags]) };
    if (!save({ ...db, tags: uniq([...db.tags, ...form.tags]), items: db.items.map((i) => (ids.includes(i.id) ? change(i) : i)) })) return;
    close();
    toast(L('Updated.', 'Güncellendi.'), { type: 'success' });
  };
  return (
    <QuickEdit onSave={store} onCancel={close} title={single ? undefined : L(`Edit ${entries.length} entries`, `${entries.length} kaydı düzenle`)}>
      <div>
        {single && (
          <>
            <Field label={L('Title', 'Başlık')} error={error}>
              <TextInput width="full" {...field('title')} />
            </Field>
            <Field label={t.slug}>
              <TextInput width="full" {...field('slug')} />
            </Field>
          </>
        )}
        <Field label={L('Status', 'Durum')}>
          <Select options={single ? states : [{ value: '', label: L('— No Change —', '— Değiştirme —') }, ...states]} {...field('state')} />
        </Field>
      </div>
      {entry.type === 'post' && (
        <Field label={L('Categories', 'Kategoriler')} group>
          <CheckboxGroup options={db.categories} {...field('cats')} />
        </Field>
      )}
      {entry.type === 'post' && (
        <Field label={L('Tags', 'Etiketler')}>
          <TagInput suggestions={db.tags} {...field('tags')} />
        </Field>
      )}
    </QuickEdit>
  );
}

function List({ db, save, type, go, change, onPreview }) {
  const L = useL();
  const lang = useLang();
  const t = useStrings();
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const items = db.items.filter((i) => i.type === type);
  const matches = (item, f) => (f === 'all' ? item.state !== 'trash' : item.state === f);
  const count = (f) => items.filter((i) => matches(i, f)).length;
  const rows = items.filter((i) => matches(i, filter) && slugify(i.title, lang).includes(slugify(query, lang)));
  const trash = filter === 'trash';
  return (
    <>
      <div className="panel-tools">
        <FilterLinks
          value={filter}
          onChange={setFilter}
          items={[
            { id: 'all', label: L('All', 'Tümü'), count: count('all') },
            { id: 'published', label: L('Published', 'Yayımlanmış'), count: count('published') },
            { id: 'draft', label: L('Drafts', 'Taslak'), count: count('draft') },
            { id: 'trash', label: L('Trash', 'Çöp'), count: count('trash') },
          ]}
        />
        <SearchBox onSearch={setQuery} />
      </div>
      <ListTable
        key={filter}
        label={type === 'post' ? L('Posts', 'Yazılar') : L('Pages', 'Sayfalar')}
        rows={rows}
        pageSize={10}
        columns={[
          {
            key: 'title',
            label: L('Title', 'Başlık'),
            width: '45%',
            sortable: true,
            render: (i) =>
              trash ? (
                <strong className="cl-row-title">{i.title}</strong>
              ) : (
                <Button variant="link" className="cl-row-title" onClick={() => go(`edit/${i.id}`)}>
                  {i.title}
                </Button>
              ),
          },
          { key: 'author', label: L('Author', 'Yazar'), render: () => db.author },
          { key: 'state', label: L('Status', 'Durum'), render: (i) => t.statuses[i.state] },
          { key: 'date', label: L('Date', 'Tarih'), sortable: true, render: (i) => formatDate(i.date, lang) },
        ]}
        rowActions={(i) =>
          trash
            ? [
                { label: L('Restore', 'Geri yükle'), onClick: () => change([i.id], 'restore') },
                { label: L('Delete Permanently', 'Kalıcı olarak sil'), danger: true, onClick: () => change([i.id], 'delete') },
              ]
            : [
                { label: t.edit, onClick: () => go(`edit/${i.id}`) },
                { label: t.preview, onClick: () => onPreview(i) },
                { label: L('Trash', 'Çöpe taşı'), danger: true, onClick: () => change([i.id], 'trash') },
              ]
        }
        bulkActions={
          trash
            ? [
                { value: 'restore', label: L('Restore', 'Geri yükle') },
                { value: 'delete', label: L('Delete permanently', 'Kalıcı olarak sil') },
              ]
            : [{ value: 'trash', label: t.moveToTrash }]
        }
        onBulkAction={(op, ids) => change(ids, op)}
        quickEdit={trash ? undefined : (entry, close) => <EntryForm entries={[entry]} {...{ db, save, close }} />}
        bulkEdit={trash ? undefined : (entries, close) => <EntryForm {...{ entries, db, save, close }} />}
      />
    </>
  );
}

function Terms({ db, save, view }) {
  const L = useL();
  const confirm = useConfirm();
  const [name, setName] = useState('');
  const category = view === 'categories';
  const key = category ? 'cats' : 'tags';
  const remove = async (term) => {
    const yes = await confirm({
      title: L(`Delete “${term}”?`, `“${term}” silinsin mi?`),
      text: L('It will be removed from all posts.', 'Tüm yazılardan kaldırılır.'),
      confirmLabel: L('Delete', 'Sil'),
      danger: true,
    });
    if (!yes) return;
    save({
      ...db,
      [view]: db[view].filter((v) => v !== term),
      items: db.items.map((i) => {
        const left = i[key].filter((v) => v !== term);
        return { ...i, [key]: category && i.type === 'post' && !left.length ? [db.defaultCategory] : left };
      }),
    });
  };
  return (
    <CardGrid>
      <Card title={category ? L('Add New Category', 'Yeni kategori ekle') : L('Add New Tag', 'Yeni etiket ekle')}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (name.trim() && save({ ...db, [view]: uniq([...db[view], name.trim()]) })) setName('');
          }}
        >
          <Field label={L('Name', 'Ad')} required>
            <TextInput width="full" maxLength={60} value={name} onChange={setName} />
          </Field>
          <Button type="submit" variant="primary" style={{ marginTop: 12 }}>
            {L('Add', 'Ekle')}
          </Button>
        </form>
      </Card>
      <ListTable
        label={category ? L('Categories', 'Kategoriler') : L('Tags', 'Etiketler')}
        rowKey="name"
        rows={db[view].map((term) => ({ name: term, count: db.items.filter((i) => i.state !== 'trash' && i[key].includes(term)).length }))}
        columns={[
          { key: 'name', label: L('Name', 'Ad'), sortable: true },
          { key: 'count', label: L('Posts', 'Yazı sayısı'), sortable: true, align: 'end' },
        ]}
        rowActions={(row) =>
          category && row.name === db.defaultCategory ? [] : [{ label: L('Delete', 'Sil'), danger: true, onClick: () => remove(row.name) }]
        }
      />
    </CardGrid>
  );
}

function Media({ db, save, uploading, setUploading }) {
  const L = useL();
  const toast = useToast();
  const confirm = useConfirm();
  const [index, setIndex] = useState(-1);
  const [editing, setEditing] = useState(null);
  const change = (id, patch) => save({ ...db, media: db.media.map((m) => (m.id === id ? { ...m, ...patch } : m)) });
  const remove = async (file) => {
    const yes = await confirm({
      title: L('Delete this file?', 'Bu dosya silinsin mi?'),
      text: L('Posts that use it will show an empty space.', 'Kullanıldığı yazılarda yeri boş kalır.'),
      confirmLabel: L('Delete', 'Sil'),
      danger: true,
    });
    if (yes && save({ ...db, media: db.media.filter((m) => m.id !== file.id) })) setIndex(-1);
  };
  return (
    <>
      {uploading && (
        <FileDrop
          style={{ marginBottom: 16 }}
          accept="image/jpeg,image/png,image/webp,image/gif"
          maxSize={750_000}
          onFiles={async (files) => {
            const added = await Promise.all(files.map(readImage));
            if (save({ ...db, media: [...db.media, ...added] })) setUploading(false);
          }}
        />
      )}
      <MediaGrid items={db.media} onOpen={(file) => setIndex(db.media.indexOf(file))} />
      <AttachmentDetails
        item={editing ? null : (db.media[index] ?? null)}
        onClose={() => setIndex(-1)}
        onChange={(patch) => change(db.media[index].id, patch)}
        onDelete={() => remove(db.media[index])}
        onEdit={() => setEditing(db.media[index])}
        onPrevious={index > 0 ? () => setIndex(index - 1) : undefined}
        onNext={index < db.media.length - 1 ? () => setIndex(index + 1) : undefined}
      />
      <Modal open={Boolean(editing)} onClose={() => setEditing(null)} size="large" title={L('Edit Image', 'Görseli düzenle')}>
        {editing && (
          <ImageEditor
            src={editing.src}
            onCancel={() => setEditing(null)}
            onSave={async (file, { width, height }) => {
              const { src } = await readImage(file);
              if (!change(editing.id, { src, width, height, size: file.size, type: file.type })) return;
              setEditing(null);
              toast(L('Image saved.', 'Görsel kaydedildi.'), { type: 'success' });
            }}
          />
        )}
      </Modal>
    </>
  );
}

function Settings({ db, save, scheme, setScheme }) {
  const L = useL();
  const toast = useToast();
  const [form, setForm] = useState({ site: db.site, domain: db.domain, author: db.author });
  const [errors, setErrors] = useState({});
  const field = (key) => ({ value: form[key], onChange: (value) => setForm({ ...form, [key]: value }) });
  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const data = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v.trim()]));
        const found = {};
        for (const key in data) if (!data[key]) found[key] = L('Fill in this field.', 'Bu alanı doldurun.');
        if (data.domain && !/^[a-z0-9.-]+$/i.test(data.domain)) {
          found.domain = L('Use letters, digits, dots and hyphens.', 'Harf, rakam, nokta ve tire kullanın.');
        }
        setErrors(found);
        if (!Object.keys(found).length && save({ ...db, ...data })) toast(L('Settings saved.', 'Ayarlar kaydedildi.'), { type: 'success' });
      }}
    >
      <SettingsTable>
        <Field label={L('Site Title', 'Site başlığı')} required error={errors.site}>
          <TextInput maxLength={42} {...field('site')} />
        </Field>
        <Field label={L('Domain', 'Alan adı')} required error={errors.domain}>
          <TextInput prefix="https://" {...field('domain')} />
        </Field>
        <Field label={L('Author name', 'Yazar adı')} required error={errors.author}>
          <TextInput maxLength={50} {...field('author')} />
        </Field>
        <Field group label={L('Color scheme', 'Renk düzeni')} help={L('Applies right away.', 'Hemen uygulanır.')}>
          <SchemePicker value={scheme} onChange={setScheme} />
        </Field>
      </SettingsTable>
      <Button type="submit" variant="primary" style={{ marginTop: 14 }}>
        {L('Save Changes', 'Değişiklikleri kaydet')}
      </Button>
    </form>
  );
}

/** The original index.html, rebuilt with the library. */
export function Panel({ path, go, exit, dirty, lang, setLang, scheme, setScheme }) {
  const L = useL();
  const t = useStrings();
  const toast = useToast();
  const confirm = useConfirm();
  const [db, save] = useStore(lang);
  const [preview, setPreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [user, setUser] = useState(null);
  const first = useRef(db.items.find((i) => i.state !== 'trash'));
  // Like the original, the panel starts in the editor.
  const view = path[0] || (first.current ? 'edit' : 'posts');
  const item = view === 'edit' ? db.items.find((i) => i.id === Number(path[1] ?? first.current?.id)) : null;
  const isPage = view === 'new-page' || item?.type === 'page';

  const names = {
    home: L('Dashboard', 'Başlangıç'),
    posts: L('Posts', 'Yazılar'),
    pages: L('Pages', 'Sayfalar'),
    categories: L('Categories', 'Kategoriler'),
    tags: L('Tags', 'Etiketler'),
    media: L('Media Library', 'Ortam kütüphanesi'),
    comments: L('Comments', 'Yorumlar'),
    menus: L('Menus', 'Menüler'),
    users: L('Users', 'Kullanıcılar'),
    settings: L('General Settings', 'Genel ayarlar'),
    login: t.logIn,
    edit: isPage ? L('Edit Page', 'Sayfayı düzenle') : L('Edit Post', 'Yazıyı düzenle'),
    new: L('Add New Post', 'Yeni yazı ekle'),
    'new-page': L('Add New Page', 'Yeni sayfa ekle'),
  };
  useEffect(() => {
    document.title = `${names[view] ?? ''} ‹ ${db.site}`;
  }, [view, db.site, isPage]);

  const change = async (ids, op) => {
    if (op === 'delete') {
      const yes = await confirm({
        title: L('Delete permanently?', 'Kalıcı olarak silinsin mi?'),
        text: L('This cannot be undone.', 'Bu işlem geri alınamaz.'),
        confirmLabel: L('Delete', 'Sil'),
        danger: true,
      });
      if (!yes) return;
    }
    const before = db;
    const items =
      op === 'delete'
        ? db.items.filter((i) => !ids.includes(i.id))
        : db.items.map((i) => {
            if (!ids.includes(i.id)) return i;
            return op === 'trash' ? { ...i, previous: i.state, state: 'trash' } : { ...i, state: i.previous || 'draft' };
          });
    if (!save({ ...db, items })) return;
    const text = {
      delete: L('Deleted.', 'Kayıt silindi.'),
      trash: L('Moved to Trash.', 'Çöpe taşındı.'),
      restore: L('Restored.', 'Geri yüklendi.'),
    }[op];
    toast(text, op === 'trash' ? { action: { label: L('Undo', 'Geri al'), onClick: () => save(before) } } : undefined);
  };

  if (view === 'login') {
    return (
      <LoginScreen
        siteName={db.site}
        message={L(
          'You are logged out. In this demo any username and password works.',
          'Çıkış yaptınız. Bu demoda her kullanıcı adı ve parola geçerlidir.',
        )}
        onLogin={async () => {
          await new Promise((resolve) => setTimeout(resolve, 500));
          go('home');
        }}
        onForgotPassword={() => new Promise((resolve) => setTimeout(resolve, 500))}
      />
    );
  }

  const editing = ['edit', 'new', 'new-page'].includes(view);
  const current = view === 'edit' ? (isPage ? 'pages' : 'posts') : view;
  let body;
  if (view === 'edit' && !item) {
    body = <EmptyState title={L('Entry not found', 'Kayıt bulunamadı')} action={<Button onClick={() => go('posts')}>{names.posts}</Button>} />;
  } else if (editing) {
    body = (
      <Editor
        key={`${view}-${item?.id ?? ''}`}
        db={db}
        save={save}
        item={item}
        type={isPage ? 'page' : 'post'}
        go={go}
        dirty={dirty}
        onTrash={(entry) => {
          change([entry.id], 'trash');
          go(entry.type === 'page' ? 'pages' : 'posts');
        }}
      />
    );
  } else {
    const action = {
      posts: [names.new, () => go('new')],
      pages: [names['new-page'], () => go('new-page')],
      media: [L('Add New File', 'Dosya yükle'), () => setUploading(!uploading)],
      users: [L('Add New User', 'Yeni kullanıcı ekle'), () => setUser({ name: '', email: '', role: 'author' })],
    }[view];
    body = (
      <>
        {view !== 'home' && <PageHeader title={names[view] ?? names.posts} actions={action && <Button onClick={action[1]}>{action[0]}</Button>} />}
        {view === 'home' && <Dashboard {...{ db, save, go }} />}
        {view === 'posts' && <List key="posts" type="post" {...{ db, save, go, change }} onPreview={setPreview} />}
        {view === 'pages' && <List key="pages" type="page" {...{ db, save, go, change }} onPreview={setPreview} />}
        {(view === 'categories' || view === 'tags') && <Terms key={view} {...{ db, save, view }} />}
        {view === 'media' && <Media {...{ db, save, uploading, setUploading }} />}
        {view === 'comments' && <Comments {...{ db, save }} />}
        {view === 'menus' && <Menus {...{ db, save, dirty }} />}
        {view === 'users' && <Users {...{ db, save }} editing={user} setEditing={setUser} />}
        {view === 'settings' && <Settings {...{ db, save, scheme, setScheme }} />}
      </>
    );
  }

  return (
    <AdminShell
      footer={L('Local demo · Data is stored in this browser.', 'Yerel demo · Veriler bu tarayıcıda saklanır.')}
      bar={
        <AdminBar
          end={
            <>
              <Preferences {...{ lang, setLang, scheme, setScheme }} />
              <AdminBarItem compact avatar={{ name: db.author }} aria-label={db.author} onClick={() => go('settings')}>
                {L('Howdy', 'Merhaba')}, {db.author}
              </AdminBarItem>
              <AdminBarItem icon="exit" compact aria-label={L('Log Out', 'Çıkış yap')} onClick={() => go('login')}>
                {L('Log Out', 'Çıkış yap')}
              </AdminBarItem>
            </>
          }
        >
          <AdminBarItem icon="arrow-left-alt" compact aria-label={L('Classic Admin', 'Klasik Admin')} onClick={exit}>
            {L('Classic Admin', 'Klasik Admin')}
          </AdminBarItem>
          <AdminBarItem icon="admin-home" onClick={() => go('home')}>
            {db.site}
          </AdminBarItem>
          <AdminBarItem icon="plus" compact aria-label={names.new} onClick={() => go('new')}>
            {L('New', 'Yeni')}
          </AdminBarItem>
        </AdminBar>
      }
      menu={
        <AdminMenu
          current={current}
          onNavigate={go}
          items={[
            { id: 'home', label: names.home, icon: 'dashboard' },
            { type: 'separator' },
            {
              id: 'posts',
              label: names.posts,
              icon: 'admin-post',
              children: [
                { id: 'posts', label: L('All Posts', 'Tüm yazılar') },
                { id: 'new', label: names.new },
                { id: 'categories', label: names.categories },
                { id: 'tags', label: names.tags },
              ],
            },
            { id: 'media', label: L('Media', 'Ortam'), icon: 'admin-media' },
            {
              id: 'pages',
              label: names.pages,
              icon: 'admin-page',
              children: [
                { id: 'pages', label: L('All Pages', 'Tüm sayfalar') },
                { id: 'new-page', label: names['new-page'] },
              ],
            },
            { id: 'comments', label: names.comments, icon: 'admin-comments', count: db.comments.filter((c) => c.state === 'pending').length },
            { type: 'separator' },
            { id: 'menus', label: names.menus, icon: 'menu' },
            { id: 'users', label: names.users, icon: 'admin-users' },
            { id: 'settings', label: L('Settings', 'Ayarlar'), icon: 'admin-settings' },
          ]}
        />
      }
    >
      {body}
      <Modal open={Boolean(preview)} onClose={() => setPreview(null)} title={t.preview}>
        {preview && <Article title={preview.title} html={preview.body} />}
      </Modal>
    </AdminShell>
  );
}
