<p align="center">
  <img src="https://raw.githubusercontent.com/eyupfidan/classic-admin/main/docs/images/hero-tr.webp" alt="Klasik Admin: herkesin bildiği panelle kendi CMS'inizi kurun" width="100%">
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/classic-admin"><img src="https://img.shields.io/npm/v/classic-admin?color=2271b1&logo=npm" alt="npm"></a>
  <img src="https://img.shields.io/badge/React-19-2271b1?logo=react&logoColor=white" alt="React 19">
  <img src="https://img.shields.io/badge/JavaScript-ES_%2B_CommonJS-2271b1?logo=javascript&logoColor=white" alt="Düz JavaScript">
  <img src="https://img.shields.io/badge/dil-EN_|_TR_|_sizinki-2271b1" alt="İngilizce, Türkçe ve kendi dilleriniz">
  <a href="LICENSE"><img src="https://img.shields.io/badge/lisans-GPL--2.0--or--later-1d2327" alt="Lisans: GPL-2.0-or-later"></a>
</p>

<p align="center"><a href="https://eyupfidan.github.io/classic-admin/"><b>Canlı demo</b></a> · <a href="https://eyupfidan.github.io/classic-admin/#/guide"><b>Rehber</b></a> · <a href="https://eyupfidan.github.io/classic-admin/#/panel"><b>Örnek panel</b></a> · <a href="https://www.npmjs.com/package/classic-admin"><b>npm</b></a></p>

<p align="center"><a href="README.md">English</a> · Türkçe</p>

```sh
npm install classic-admin
```

**WordPress'i bırakıyorsunuz ama ekip panelini mi seviyor?** Klasik Admin o paneli React bileşenleri olarak verir; kendi CMS'inizin önüne koyarsınız. Koyu yan menü, yazı listeleri, yayımla kutusu ve klasik editör herkesin alıştığı yerdedir. Kimse yeni bir panel öğrenmek zorunda kalmaz.

Kimler için:

- WordPress'ten gelen müşterilere özel veya headless CMS yapan geliştiriciler
- içeriğini başka bir altyapıya taşıyan ama yazma düzenini korumak isteyen ekipler
- blok editör yerine klasik editörü sevenler

Klasik Admin yalnızca arayüzdür. İçeriğin saklanması, kullanıcılar, yetkiler ve yayın sizin sunucunuzda kalır; dil ve API serbesttir. WordPress veya PHP gerekmez.

## Neler var

- İncelemek için **eksiksiz bir örnek panel**: yazılar, sayfalar, kategoriler, etiketler, ortam, yorumlar, menüler, kullanıcılar, ayarlar, çöp ve ön izleme
- **93 bileşen**: giriş ekranından, TinyMCE gerektirmeyen tam bir yazı editörüne kadar
- **Başlangıç projesi**: giriş, yazılar, ortam ve ayarlarla, API'nize bağlanmaya hazır
- **TypeScript tipleri**: her bileşen için, açıklamaları editörünüzde görünür
- **9 renk düzeni**: WordPress profil ekranındakiler
- **Varsayılan İngilizce**, Türkçe hazır, diğer diller tek bir nesneyle; sağdan sola düzen de var
- **Klavye ve ekran okuyucu desteği**: menü, pencere, sekme, ağaç ve tablolarda
- **Tek bağımlılık** (DOMPurify); sıkıştırılmış hâlde tamamı 54 KB JavaScript ve tüm simgelerle 41 KB CSS; kullanmadığınız bileşenler derlemede dışarıda kalır

## WordPress ekranından bileşene

| WordPress ekranı | Kullanacağınız bileşenler |
| --- | --- |
| Giriş | `LoginScreen` |
| Üst çubuk ve menü | `AdminShell`, `AdminBar`, `AdminMenu` |
| Başlangıç | `BoxBoard`, `WelcomePanel`, `Card`, `GlanceList`, `Timeline` |
| Tüm yazılar, sayfalar, kullanıcılar | `ListTable`, `QuickEdit`, `FilterLinks`, `SearchBox` |
| Yazıyı düzenle | `EditorLayout`, `TitleInput`, `Permalink`, `ClassicEditor`, `PublishBox`, `CategoryBox`, `TagInput`, `FeaturedImage`, `useAutosave()`, `PostLockDialog` |
| Sürümler | `RevisionCompare` |
| Ortam kütüphanesi | `MediaGrid`, `MediaPicker`, `FileDrop`, `AttachmentDetails`, `ImageEditor`, `GalleryPicker` |
| Yorumlar | `CommentItem`, `RowActions` |
| Menüler | `SortableList` |
| Bileşenler (Widgets) | `WidgetAreas` |
| Özelleştirici | `Customizer` |
| Temalar ve eklentiler | `ThemeCard`, `ExtensionCard`, `ListTable`, `CodeEditor` |
| Site sağlığı | `SiteHealth` |
| Ayarlar ve profil | `SettingsTable`, `Field`, `SchemePicker` |

![Başlangıç kutuları, hızlı düzenleme, sürümler, görsel düzenleyici, özelleştirici ve bileşen alanları](https://raw.githubusercontent.com/eyupfidan/classic-admin/main/docs/images/screens.webp)

## Bileşenler

![Editör, bildirimler, liste tablosu, yayımla kutusu, renk seçici, takvim, menüler ve kartlar](https://raw.githubusercontent.com/eyupfidan/classic-admin/main/docs/images/components.webp)

| Grup | Bileşenler |
| --- | --- |
| Temel | Button, ButtonGroup, SplitButton, Icon, Badge, CountBubble, Avatar, Kbd, Spinner, ProgressBar, Skeleton |
| Formlar | Field, SettingsTable, TextInput, Textarea, Select, Checkbox, CheckboxGroup, RadioGroup, Switch, NumberInput, Slider, PasswordInput, SearchBox, Combobox, TagInput, DateInput, Calendar, ColorPicker, FileDrop, SchemePicker |
| Yerleşim | ClassicProvider, AdminShell, AdminBar, AdminBarItem, AdminMenu, LoginScreen, PageHeader, ScreenMeta, PostBox, Card, CardGrid, EditorLayout, WelcomePanel |
| Gezinme | Tabs, FilterLinks, Pagination, Breadcrumbs, Stepper, Accordion, DropdownMenu, CommandPalette |
| Veri | ListTable, QuickEdit, RowActions, SortableList, TreeView, GlanceList, MetaList, Timeline, CommentItem, ExtensionCard, ThemeCard, Rating, CodeBlock |
| Geri bildirim | Notice, Modal, Drawer, ConfirmDialog, Popover, Tooltip, Tour, EmptyState, `useToast()`, `useConfirm()` |
| Yazı | ClassicEditor, TitleInput, Permalink, PublishBox, CategoryBox, FeaturedImage, MediaGrid, MediaPicker, AttachmentDetails, ImageEditor, GalleryPicker, RevisionCompare, AutosaveStatus, PostLockDialog, Article, `useAutosave()` |
| Site | BoxBoard, WidgetAreas, Customizer, CodeEditor, SiteHealth |

[Canlı vitrinde](https://eyupfidan.github.io/classic-admin/) her birinin örneği, kodu ve özellikleri, 349 simgenin tamamı ve çalışan bir [örnek panel](https://eyupfidan.github.io/classic-admin/#/panel) var. Kendi bilgisayarınızda çalıştırmak için:

```sh
npm install
npm run dev
```

## Yeni bir panele başlayın

[Başlangıç projesi](starter), girişi, yazıları, ortamı ve ayarları olan küçük bir CMS panelidir:

```sh
npx degit eyupfidan/classic-admin/starter my-admin
cd my-admin
npm install
npm run dev
```

Hemen çalışır ve verilerini tarayıcıda tutar. Ekran metinleri İngilizcedir. Tüm okuma ve kaydetme tek dosyadadır: [src/api.js](starter/src/api.js). İçindeki işlevlerin yerine kendi sunucunuza giden çağrıları koyun; o zamana kadar herkesin girişini kabul eder.

## Var olan bir uygulamaya ekleyin

React 19 gerekir.

```sh
npm install classic-admin
```

```jsx
import { ClassicProvider, Button, useToast } from 'classic-admin';
import 'classic-admin/style.css';

function Kaydet() {
  const toast = useToast();
  return <Button variant="primary" onClick={() => toast('Kaydedildi.')}>Kaydet</Button>;
}

export default function App() {
  return (
    <ClassicProvider locale="tr">
      <Kaydet />
    </ClassicProvider>
  );
}
```

`ClassicProvider` stilleri, dili, renk düzenini, iletileri ve onay pencerelerini taşır. Uygulamanın en dışına bir kez koyun.

Her yerde geçerli iki kural:

- `onChange` önce olayı değil **değeri** verir: `<TextInput onChange={setTitle} />`.
- Form denetimleri hem denetimli (`value`) hem denetimsiz (`defaultValue`) çalışır.

## Kendi CMS panelinizi kurun

Yazı listesi, editörü ve kendi API'nize kaydı olan küçük ama eksiksiz bir panel:

```jsx
import { useEffect, useState } from 'react';
import {
  AdminBar, AdminBarItem, AdminMenu, AdminShell, Button, ClassicEditor, ClassicProvider,
  EditorLayout, ListTable, PageHeader, PublishBox, TitleInput, useToast,
} from 'classic-admin';
import 'classic-admin/style.css';

const loadPosts = () => fetch('/api/posts').then((r) => r.json());
const savePost = (post) =>
  fetch('/api/posts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(post),
  }).then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.statusText))));

function Posts({ onEdit }) {
  const [posts, setPosts] = useState([]);
  useEffect(() => {
    loadPosts().then(setPosts);
  }, []);
  return (
    <>
      <PageHeader title="Yazılar" actions={<Button onClick={() => onEdit(null)}>Yeni yazı ekle</Button>} />
      <ListTable
        rows={posts}
        pageSize={20}
        columns={[
          { key: 'title', label: 'Başlık', sortable: true },
          { key: 'status', label: 'Durum' },
        ]}
        rowActions={(post) => [{ label: 'Düzenle', onClick: () => onEdit(post) }]}
      />
    </>
  );
}

function EditPost({ initial }) {
  const toast = useToast();
  const [post, setPost] = useState(initial ?? { title: '', body: '', status: 'draft' });
  const save = async (status) => {
    try {
      setPost(await savePost({ ...post, status }));
      toast('Kaydedildi.', { type: 'success' });
    } catch {
      toast('Kaydedilemedi. Yeniden deneyin.', { type: 'error' });
    }
  };
  return (
    <>
      <PageHeader title={post.id ? 'Yazıyı düzenle' : 'Yeni yazı ekle'} />
      <EditorLayout sidebar={<PublishBox status={post.status} onSave={save} />}>
        <TitleInput value={post.title} onChange={(title) => setPost({ ...post, title })} />
        <ClassicEditor value={post.body} onChange={(body) => setPost({ ...post, body })} />
      </EditorLayout>
    </>
  );
}

export default function Admin() {
  const [page, setPage] = useState('posts');
  const [post, setPost] = useState(null);
  const edit = (next) => {
    setPost(next);
    setPage('new');
  };
  return (
    <ClassicProvider locale="tr">
      <AdminShell
        bar={<AdminBar><AdminBarItem icon="admin-home">Sitem</AdminBarItem></AdminBar>}
        menu={
          <AdminMenu
            current={page}
            onNavigate={(id) => (id === 'new' ? edit(null) : setPage(id))}
            items={[
              {
                id: 'posts',
                label: 'Yazılar',
                icon: 'admin-post',
                children: [{ id: 'posts', label: 'Tüm yazılar' }, { id: 'new', label: 'Yeni yazı ekle' }],
              },
            ]}
          />
        }
      >
        {page === 'posts' ? <Posts onEdit={edit} /> : <EditPost key={post?.id ?? 'new'} initial={post} />}
      </AdminShell>
    </ClassicProvider>
  );
}
```

[Başlangıç projesi](starter) buna girişi, kategorileri, ortamı ve ayarları ekler. Yorumlar, menüler ve kullanıcılar için [demo/panel](demo/panel) içindeki örnek panele bakın.

Canlıya geçmeden önce sunucunuz kimin giriş yaptığını, neye yetkisi olduğunu ve gönderilen HTML'i denetlemelidir.

## Sık yapılan işler

[Rehber](https://eyupfidan.github.io/classic-admin/#/guide) bunları çalışan örneklerle adım adım anlatır.

**Hata iletili form alanı**

```jsx
<Field label="Site başlığı" error={error} required>
  <TextInput value={title} onChange={setTitle} />
</Field>
```

**Durum süzgeçli, toplu işlemli ve sayfalı liste**

```jsx
<FilterLinks value={filter} onChange={setFilter} items={[{ id: 'all', label: 'Tümü', count: 12 }, { id: 'draft', label: 'Taslaklar', count: 3 }]} />
<ListTable
  rows={posts}
  pageSize={20}
  columns={[{ key: 'title', label: 'Başlık', sortable: true }, { key: 'author', label: 'Yazar' }]}
  rowActions={(post) => [{ label: 'Düzenle', onClick: () => edit(post) }]}
  bulkActions={[{ value: 'trash', label: 'Çöpe taşı' }]}
  onBulkAction={(action, ids) => trash(ids)}
/>
```

**Önce sor, sonra bildir**

```jsx
const confirm = useConfirm();
const toast = useToast();

const emptyTrash = async () => {
  if (await confirm({ title: 'Çöp boşaltılsın mı?', confirmLabel: 'Çöpü boşalt', danger: true })) {
    await api.emptyTrash();
    toast('Çöp boşaltıldı.', { type: 'success' });
  }
};
```

**Editöre görsel ekleme**

```jsx
const editor = useRef(null);
const [picking, setPicking] = useState(false);

<ClassicEditor ref={editor} value={html} onChange={setHtml} onAddMedia={() => setPicking(true)} />
<MediaPicker
  open={picking}
  onClose={() => setPicking(false)}
  items={files}
  onUpload={upload}
  onSelect={(file) => editor.current.insertHTML(`<img src="${file.src}" alt="${file.alt}">`)}
/>
```

## TypeScript

Tipler paketle birlikte gelir. Her bileşenin bir özellik tipi vardır, `ListTable` da satırlarınızı tanır:

```tsx
import { ListTable, type Column } from 'classic-admin';

type Post = { id: number; title: string; words: number };

const columns: Column<Post>[] = [
  { key: 'title', label: 'Başlık', sortable: true },
  { key: 'words', label: 'Sözcük', render: (post) => post.words.toLocaleString() },
];

<ListTable rows={posts} columns={columns} />
```

## Listede düzenleme, yazarken kaydetme

`quickEdit` satırın içinde, `bulkEdit` seçilen tüm satırlar için bir form açar:

```jsx
<ListTable
  rows={posts}
  columns={columns}
  quickEdit={(post, close) => (
    <QuickEdit onCancel={close} onSave={async (data) => { await api.rename(post.id, data.get('title')); close(); }}>
      <Field label="Başlık"><TextInput name="title" defaultValue={post.title} /></Field>
    </QuickEdit>
  )}
/>
```

`useAutosave` yazmaya ara verilmesini bekler, kaydeder, başarısız olursa yeniden dener:

```jsx
const autosave = useAutosave(draft, (value) => api.saveDraft(value));

<ClassicEditor value={draft} onChange={setDraft} status={<AutosaveStatus status={autosave.status} savedAt={autosave.savedAt} />} />
```

Editör "Devamını oku" çizgisi ve sayfa sonu ekleyebilir. `splitContent(html)` siteniz için giriş bölümünü ve sayfaları verir. Galeriler düz HTML'dir; `Article` dışında `cl-gallery` sınıfını sitenizde siz biçimlendirin.

## Renk düzenleri

![Dokuz renk düzeni: varsayılan, açık, modern, mavi, kahve, ektoplazma, gece yarısı, okyanus ve gün doğumu](https://raw.githubusercontent.com/eyupfidan/classic-admin/main/docs/images/color-schemes.webp)

```jsx
<ClassicProvider scheme="midnight">
```

Kendi renkleriniz için [src/styles/tokens.css](src/styles/tokens.css) içindeki değişkenleri ezin:

```css
.cl {
  --cl-accent: #7a1f5c;
  --cl-accent-hover: #5f1748;
}
```

## Diller

```jsx
<ClassicProvider locale="tr">
```

İstediğiniz dili ekleyin. Yazmadığınız metinler İngilizce kalır; tarih, sayı, sıralama ve büyük harf `code` değerine uyar. Sağdan sola yazılan diller için `dir: 'rtl'` verin.

```jsx
import { ClassicProvider, defineLocale } from 'classic-admin';

const de = defineLocale({ code: 'de', publish: 'Veröffentlichen', saveDraft: 'Entwurf speichern' });

<ClassicProvider locale={de}>
```

Tüm anahtarlar [src/locales/en.js](src/locales/en.js) dosyasındadır. Tek tek metin değiştirmek için `strings={{ publish: 'Yayına al' }}` kullanın.

## Telefonda

![Telefonda editör, menü ve liste tablosu](https://raw.githubusercontent.com/eyupfidan/classic-admin/main/docs/images/mobile.webp)

Menü yandan açılır, yan kutular editörün altına iner, tablo satırları tek tek açılır.

## Bilmekte fayda var

- ClassicEditor, DOMPurify ile temizlenmiş HTML verir. İçeriği sunucuda da denetleyin; tarayıcıdaki filtre tek başına güvenlik sınırı değildir.
- ClassicEditor tarayıcının kendi düzenleme komutlarını kullanır. Geri al, girinti düğmelerini kapsamaz; yapıştırılan metin yabancı stillerini kaybeder.
- Article yalnızca istemcide çizilir, çünkü HTML temizliği tarayıcı DOM'u ister.

## Geliştirme

```sh
npm run dev             # canlı yenilenen vitrin
npm test                # testler
npm run build           # kütüphane ve tipler, dist/ içine
npm run test:types      # tipleri denetler, derlemeden sonra
npm run build:showcase  # durağan vitrin, showcase/ içine; çift tıklayınca açılır
```

Dil ve bileşen eklemek için [CONTRIBUTING.md](CONTRIBUTING.md), sürümlerde neyin değiştiği için [CHANGELOG.md](CHANGELOG.md) dosyasına bakın (İngilizce).

## Lisans

Stiller, renkler ve Dashicons WordPress'ten geldiği için [GPL-2.0-or-later](LICENSE). Kaynaklar ve fotoğraf atıfları [NOTICE.md](NOTICE.md) dosyasındadır. Klasik Admin bağımsız bir çalışmadır, resmî bir WordPress ürünü değildir.
