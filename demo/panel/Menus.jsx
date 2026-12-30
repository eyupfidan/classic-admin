import { useEffect, useState } from 'react';
import { Accordion, Button, CheckboxGroup, EditorLayout, EmptyState, Field, PostBox, slugify, SortableList, TextInput, useToast } from '../../src/index.js';
import { useL, useLang } from '../i18n.js';

let created = 0;
const newId = () => `menu-${Date.now()}-${++created}`;
const validAddress = (url) => /^(https?:\/\/\S+|\/\S*|#\S*)$/i.test(url);

export function Menus({ db, save, dirty }) {
  const L = useL();
  const lang = useLang();
  const toast = useToast();
  const [menu, setMenuState] = useState(db.menu);
  const [picked, setPicked] = useState([]);
  const [link, setLink] = useState({ url: '', label: '' });
  const [error, setError] = useState(null);
  const [changed, setChanged] = useState(false);
  const setMenu = (next) => {
    setMenuState(next);
    setChanged(true);
    dirty.current = true;
  };
  useEffect(
    () => () => {
      dirty.current = false;
    },
    [dirty],
  );

  const kinds = { page: L('Page', 'Sayfa'), post: L('Post', 'Yazı'), category: L('Category', 'Kategori'), link: L('Custom Link', 'Özel bağlantı') };
  const entries = (type) => db.items.filter((i) => i.type === type && i.state === 'published').map((i) => ({ label: i.title, url: `/${i.slug}` }));
  const sources = {
    page: entries('page'),
    post: entries('post'),
    category: db.categories.map((name) => ({ label: name, url: `/category/${slugify(name, lang)}` })),
  };
  const add = (type, items) => setMenu([...menu, ...items.map((item) => ({ ...item, id: newId(), type: kinds[type], depth: 0 }))]);
  const change = (id, patch) => setMenu(menu.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  // The items under a removed one move up one level.
  const remove = (id) => {
    const at = menu.findIndex((item) => item.id === id);
    const depth = menu[at].depth ?? 0;
    let inside = true;
    setMenu(
      menu.flatMap((item, i) => {
        if (i === at) return [];
        if (i < at || !inside || (item.depth ?? 0) <= depth) {
          if (i > at) inside = false;
          return [item];
        }
        return [{ ...item, depth: item.depth - 1 }];
      }),
    );
  };

  const choices = (type) => (
    <form
      className="demo-stack"
      onSubmit={(e) => {
        e.preventDefault();
        add(type, sources[type].filter((item) => picked.includes(`${type}:${item.url}`)));
        setPicked([]);
      }}
    >
      {sources[type].length ? (
        <CheckboxGroup value={picked} onChange={setPicked} options={sources[type].map((item) => ({ value: `${type}:${item.url}`, label: item.label }))} />
      ) : (
        <p>{L('Nothing published yet.', 'Henüz yayımlanmış bir şey yok.')}</p>
      )}
      <Button type="submit" disabled={!picked.some((key) => key.startsWith(`${type}:`))}>
        {L('Add to Menu', 'Menüye ekle')}
      </Button>
    </form>
  );

  return (
    <EditorLayout
      className="panel-menus"
      sidebar={
        <Accordion
          defaultValue={['page']}
          items={[
            { id: 'page', title: L('Pages', 'Sayfalar'), content: choices('page') },
            { id: 'post', title: L('Posts', 'Yazılar'), content: choices('post') },
            {
              id: 'link',
              title: L('Custom Links', 'Özel bağlantılar'),
              content: (
                <form
                  className="demo-stack"
                  noValidate
                  onSubmit={(e) => {
                    e.preventDefault();
                    const url = link.url.trim();
                    if (!validAddress(url)) return setError(L('Start with https:// or /', 'https:// veya / ile başlayın.'));
                    setError(null);
                    add('link', [{ url, label: link.label.trim() || url }]);
                    setLink({ url: '', label: '' });
                  }}
                >
                  <Field label="URL" error={error}>
                    <TextInput width="full" value={link.url} onChange={(url) => setLink({ ...link, url })} />
                  </Field>
                  <Field label={L('Link Text', 'Bağlantı metni')}>
                    <TextInput width="full" value={link.label} onChange={(label) => setLink({ ...link, label })} />
                  </Field>
                  <Button type="submit">{L('Add to Menu', 'Menüye ekle')}</Button>
                </form>
              ),
            },
            { id: 'category', title: L('Categories', 'Kategoriler'), content: choices('category') },
          ]}
        />
      }
    >
      <PostBox
        title={L('Menu Structure', 'Menü yapısı')}
        footer={
          <Button
            variant="primary"
            disabled={!changed}
            onClick={() => {
              const clean = menu.map((item) => ({ ...item, label: item.label.trim() || item.url }));
              if (!save({ ...db, menu: clean })) return;
              setMenuState(clean);
              setChanged(false);
              dirty.current = false;
              toast(L('Menu saved.', 'Menü kaydedildi.'), { type: 'success' });
            }}
          >
            {L('Save Menu', 'Menüyü kaydet')}
          </Button>
        }
      >
        {menu.length ? (
          <>
            <p style={{ marginBottom: 12 }}>
              {L('Drag the items or use the arrows. Open an item to change its text.', 'Öğeleri sürükleyin veya okları kullanın. Metnini değiştirmek için öğeyi açın.')}
            </p>
            <SortableList
              items={menu}
              onChange={setMenu}
              maxDepth={2}
              renderDetails={(item) => (
                <div className="demo-stack">
                  <Field label={L('Navigation Label', 'Dolaşım etiketi')}>
                    <TextInput width="full" value={item.label} onChange={(label) => change(item.id, { label })} />
                  </Field>
                  <p className="cl-help">{item.url}</p>
                  <Button variant="link-danger" onClick={() => remove(item.id)}>
                    {L('Remove', 'Kaldır')}
                  </Button>
                </div>
              )}
            />
          </>
        ) : (
          <EmptyState icon="menu" title={L('The menu is empty', 'Menü boş')}>
            {L('Add pages, posts or links from the boxes.', 'Kutulardan sayfa, yazı veya bağlantı ekleyin.')}
          </EmptyState>
        )}
      </PostBox>
    </EditorLayout>
  );
}
