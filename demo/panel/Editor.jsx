import { useEffect, useRef, useState } from 'react';
import {
  Article,
  Button,
  CategoryBox,
  Checkbox,
  ClassicEditor,
  EditorLayout,
  FeaturedImage,
  formatDate,
  galleryHTML,
  GalleryPicker,
  MediaPicker,
  MetaList,
  Modal,
  PageHeader,
  Permalink,
  PostBox,
  PublishBox,
  RevisionCompare,
  sanitizeHTML,
  ScreenMeta,
  slugify,
  TagInput,
  Textarea,
  TitleInput,
  useConfirm,
  useToast,
} from '../../src/index.js';
import { useL, useLang } from '../i18n.js';
import { readImage } from './store.js';

const uniq = (list) => [...new Set(list)];
const escape = (text) => text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

function download(item, lang) {
  const page = `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escape(item.title)}</title><style>body{max-width:750px;margin:40px auto;padding:0 20px;font:18px/1.65 Georgia,serif;overflow-wrap:anywhere}img{max-width:100%;height:auto}</style></head><body><article><h1>${escape(item.title)}</h1>${sanitizeHTML(item.body)}</article></body></html>`;
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([page], { type: 'text/html;charset=utf-8' }));
  link.download = `${item.slug || 'post'}.html`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1500);
}

export function Editor({ db, save, item: saved, type, go, dirty, onTrash }) {
  const L = useL();
  const lang = useLang();
  const toast = useToast();
  const confirm = useConfirm();
  const editor = useRef(null);
  const page = type === 'page';
  const [item, setItem] = useState(
    () =>
      saved ?? {
        type,
        title: '',
        slug: '',
        body: '',
        excerpt: '',
        cats: page ? [] : [db.defaultCategory],
        tags: [],
        state: 'draft',
        access: 'public',
      },
  );
  const [changed, setChanged] = useState(false);
  const [savedAt, setSavedAt] = useState(null);
  const [preview, setPreview] = useState(false);
  const [picking, setPicking] = useState(null);
  const [hidden, setHidden] = useState([]);
  const [gallery, setGallery] = useState(false);
  const [comparing, setComparing] = useState(false);

  const edit = (patch) => {
    setItem((old) => ({ ...old, ...patch }));
    setChanged(true);
    dirty.current = true;
  };
  useEffect(
    () => () => {
      dirty.current = false;
    },
    [dirty],
  );
  const slug = item.slug || slugify(item.title, lang) || L('new', 'yeni');

  const version = (entry) => ({ id: entry.date, date: entry.date, author: db.author, title: entry.title, body: entry.body });
  const store = (state = item.state) => {
    if (!item.title.trim()) {
      toast(L('Enter a title first.', 'Önce bir başlık girin.'), { type: 'warning' });
      document.querySelector('.cl-title-input').focus();
      return;
    }
    const next = {
      ...item,
      id: item.id ?? Date.now(),
      title: item.title.trim(),
      slug,
      state,
      date: new Date().toISOString(),
      cats: page || item.cats.length ? item.cats : [db.defaultCategory],
    };
    const before = item.revisions ?? (saved ? [version(saved)] : []);
    next.revisions = [...before, version(next)].slice(-10);
    const ok = save({
      ...db,
      items: [next, ...db.items.filter((i) => i.id !== next.id)],
      tags: uniq([...db.tags, ...next.tags]),
    });
    if (!ok) return;
    setItem(next);
    setChanged(false);
    dirty.current = false;
    setSavedAt(new Date());
    toast(
      state === 'published'
        ? L('Published in this browser. Nothing was sent to the internet.', 'Tarayıcıda yayımlandı. İnternete gönderilmedi.')
        : L('Draft saved in this browser.', 'Taslak bu tarayıcıya kaydedildi.'),
      { type: 'success' },
    );
    if (!item.id) go(`edit/${next.id}`);
  };

  const latest = useRef(store);
  latest.current = store;
  useEffect(() => {
    const onKey = (e) => {
      if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 's' || document.querySelector('dialog[open]')) return;
      e.preventDefault();
      latest.current();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const used = (cat) => db.items.filter((i) => i.state !== 'trash' && i.cats.includes(cat)).length;
  const boxes = {
    ...(!page && { cats: L('Categories', 'Kategoriler'), tags: L('Tags', 'Etiketler') }),
    cover: L('Featured image', 'Öne çıkan görsel'),
    excerpt: L('Excerpt', 'Özet'),
  };
  const shows = (box) => box in boxes && !hidden.includes(box);
  const status = changed
    ? L('Unsaved changes', 'Kaydedilmemiş değişiklikler')
    : savedAt
      ? `${L('Saved', 'Kaydedildi')} · ${savedAt.toLocaleTimeString(lang)}`
      : item.id
        ? `${L('Last edited:', 'Son düzenleme:')} ${formatDate(item.date, lang)}`
        : L('Not saved yet', 'Henüz kaydedilmedi');

  return (
    <div className="panel-editor">
      <ScreenMeta
        tabs={[
          {
            label: L('Screen Options', 'Ekran tercihleri'),
            content: (
              <div className="demo-row">
                {Object.entries(boxes).map(([box, label]) => (
                  <Checkbox
                    key={box}
                    label={label}
                    checked={!hidden.includes(box)}
                    onChange={(on) => setHidden(on ? hidden.filter((h) => h !== box) : [...hidden, box])}
                  />
                ))}
              </div>
            ),
          },
          {
            label: L('Help', 'Yardım'),
            content: L(
              'Use the formatting tools on the Visual tab and HTML tags on the Text tab. Save with Ctrl / ⌘ + S. Entries are only stored in this browser.',
              'Görsel sekmesinde biçimlendirme araçlarını, Metin sekmesinde HTML etiketlerini kullanın. Ctrl / ⌘ + S ile kaydedin. Kayıtlar yalnızca bu tarayıcıda tutulur.',
            ),
          },
        ]}
      />
      <PageHeader
        title={
          item.id
            ? page
              ? L('Edit Page', 'Sayfayı düzenle')
              : L('Edit Post', 'Yazıyı düzenle')
            : page
              ? L('Add New Page', 'Yeni sayfa ekle')
              : L('Add New Post', 'Yeni yazı ekle')
        }
        actions={
          item.id && (
            <Button onClick={() => go(page ? 'new-page' : 'new')}>
              {page ? L('Add New Page', 'Yeni sayfa ekle') : L('Add New Post', 'Yeni yazı ekle')}
            </Button>
          )
        }
      />
      <EditorLayout
        sidebar={
          <>
            <PublishBox
              status={item.state}
              onSave={store}
              visibility={item.access}
              onVisibilityChange={(access) => edit({ access })}
              date={item.state === 'published' ? item.date.slice(0, 10) : null}
              onPreview={() => setPreview(true)}
              onTrash={
                item.id &&
                (async () => {
                  const yes = await confirm({
                    title: L('Move to Trash?', 'Çöpe taşınsın mı?'),
                    text: L('Unsaved changes will be lost.', 'Kaydedilmemiş değişiklikler silinir.'),
                    confirmLabel: L('Move to Trash', 'Çöpe taşı'),
                    danger: true,
                  });
                  if (!yes) return;
                  dirty.current = false;
                  onTrash(item);
                })
              }
            >
              {item.revisions?.length > 1 && (
                <MetaList
                  items={[
                    {
                      icon: 'backup',
                      label: L('Revisions:', 'Sürümler:'),
                      value: item.revisions.length,
                      action: (
                        <Button variant="link" onClick={() => setComparing(true)}>
                          {L('Browse', 'Göz at')}
                        </Button>
                      ),
                    },
                  ]}
                />
              )}
            </PublishBox>
            {shows('cats') && (
              <PostBox title={boxes.cats}>
                <CategoryBox
                  options={db.categories}
                  value={item.cats}
                  onChange={(cats) => edit({ cats })}
                  popular={[...db.categories].sort((a, b) => used(b) - used(a)).slice(0, 3)}
                  onCreate={(name) => save({ ...db, categories: uniq([...db.categories, name]) }) && edit({ cats: uniq([...item.cats, name]) })}
                />
              </PostBox>
            )}
            {shows('tags') && (
              <PostBox title={boxes.tags}>
                <TagInput value={item.tags} onChange={(tags) => edit({ tags })} suggestions={db.tags} />
              </PostBox>
            )}
            {shows('cover') && (
              <PostBox title={boxes.cover}>
                <FeaturedImage
                  image={db.media.find((m) => m.id === item.cover)}
                  onPick={() => setPicking('cover')}
                  onRemove={() => edit({ cover: undefined })}
                />
              </PostBox>
            )}
            <Button icon="download" style={{ marginTop: 18 }} onClick={() => download({ ...item, slug }, lang)}>
              {L('Download HTML', 'HTML indir')}
            </Button>
          </>
        }
      >
        <TitleInput value={item.title} onChange={(title) => edit({ title })} />
        <Permalink base={`https://${db.domain}/`} slug={slug} onChange={(next) => edit({ slug: next })} onOpen={() => setPreview(true)} />
        <ClassicEditor
          ref={editor}
          value={item.body}
          onChange={(body) => edit({ body })}
          onAddMedia={() => setPicking('insert')}
          status={status}
          height={435}
          mediaButtons={
            <Button icon="format-gallery" onClick={() => setGallery(true)}>
              {L('Create Gallery', 'Galeri oluştur')}
            </Button>
          }
        />
        {shows('excerpt') && (
          <PostBox title={boxes.excerpt} style={{ marginTop: 18 }}>
            <Textarea aria-label={boxes.excerpt} value={item.excerpt ?? ''} onChange={(excerpt) => edit({ excerpt })} />
          </PostBox>
        )}
      </EditorLayout>
      <Modal open={preview} onClose={() => setPreview(false)} title={L('Preview', 'Ön izleme')}>
        <Article title={item.title || L('Untitled', 'Başlıksız')} html={item.body} />
      </Modal>
      <Modal open={comparing} onClose={() => setComparing(false)} size="large" title={L('Compare Revisions', 'Sürümleri karşılaştır')}>
        <RevisionCompare
          revisions={item.revisions ?? []}
          fields={[
            { key: 'title', label: L('Title', 'Başlık') },
            { key: 'body', label: L('Content', 'İçerik') },
          ]}
          onRestore={(old) => {
            edit({ title: old.title, body: old.body });
            setComparing(false);
            toast(L('The old version is in the editor. Save to keep it.', 'Eski sürüm editörde. Kalması için kaydedin.'));
          }}
        />
      </Modal>
      <GalleryPicker
        open={gallery}
        onClose={() => setGallery(false)}
        items={db.media}
        onInsert={(files, columns) => editor.current.insertHTML(galleryHTML(files, columns))}
      />
      <MediaPicker
        open={Boolean(picking)}
        onClose={() => setPicking(null)}
        items={db.media}
        title={picking === 'cover' ? L('Featured image', 'Öne çıkan görsel') : L('Add Media', 'Ortam ekle')}
        selectLabel={picking === 'cover' ? L('Set featured image', 'Öne çıkan görseli belirle') : L('Insert into post', 'Yazıya ekle')}
        accept="image/jpeg,image/png,image/webp,image/gif"
        maxSize={750_000}
        onUpload={async (files) => save({ ...db, media: [...db.media, ...(await Promise.all(files.map(readImage)))] })}
        onSelect={(file) => {
          if (picking === 'cover') edit({ cover: file.id });
          else editor.current.insertHTML(`<img src="${escape(file.src)}" alt="${escape(file.alt)}">`);
        }}
      />
    </div>
  );
}
