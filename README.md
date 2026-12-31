<p align="center">
  <img src="https://raw.githubusercontent.com/eyupfidan/classic-admin/main/docs/images/hero.webp" alt="Classic Admin: build your own CMS with the admin people already know" width="100%">
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/classic-admin"><img src="https://img.shields.io/npm/v/classic-admin?color=2271b1&logo=npm" alt="npm"></a>
  <img src="https://img.shields.io/badge/React-19-2271b1?logo=react&logoColor=white" alt="React 19">
  <img src="https://img.shields.io/badge/JavaScript-ES_%2B_CommonJS-2271b1?logo=javascript&logoColor=white" alt="Plain JavaScript">
  <img src="https://img.shields.io/badge/languages-EN_|_TR_|_yours-2271b1" alt="English, Turkish and your own languages">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-GPL--2.0--or--later-1d2327" alt="License: GPL-2.0-or-later"></a>
</p>

<p align="center"><a href="https://eyupfidan.github.io/classic-admin/"><b>Live demo</b></a> · <a href="https://eyupfidan.github.io/classic-admin/#/guide"><b>Guide</b></a> · <a href="https://eyupfidan.github.io/classic-admin/#/panel"><b>Sample panel</b></a> · <a href="https://www.npmjs.com/package/classic-admin"><b>npm</b></a></p>

<p align="center">English · <a href="README.tr.md">Türkçe</a></p>

```sh
npm install classic-admin
```

**Leaving WordPress, but your editors love its admin?** Classic Admin gives you that admin as React components, so you can put it in front of your own CMS. The dark side menu, the post lists, the publish box and the classic editor are where people expect them. Nobody has to learn a new panel.

It is made for:

- developers who build a custom or headless CMS for clients coming from WordPress
- teams that move their content to another backend and want to keep their writing routine
- anyone who prefers the classic editor to the block editor

Classic Admin is the interface only. Content storage, users, permissions and publishing stay in your backend, in any language, over any API. No WordPress or PHP is needed.

## What you get

- **A full sample panel** to look at: posts, pages, categories, tags, media, comments, menus, users, settings, trash and preview
- **93 components**, from the login screen to a complete post editor that does not need TinyMCE
- **A starter project** with login, posts, media and settings, ready for your API
- **TypeScript types** for every component, with descriptions in your editor
- **9 color schemes**, the ones from the WordPress profile screen
- **English by default**, Turkish included, any other language with one object, right-to-left layouts too
- **Keyboard and screen reader support** in menus, dialogs, tabs, trees and tables
- **One dependency** (DOMPurify), 54 KB of JavaScript for everything and 41 KB of CSS with all icons, gzipped; your bundler leaves out the components you do not use

## From WordPress screens to components

| WordPress screen | Build it with |
| --- | --- |
| Login | `LoginScreen` |
| Admin bar and menu | `AdminShell`, `AdminBar`, `AdminMenu` |
| Dashboard | `BoxBoard`, `WelcomePanel`, `Card`, `GlanceList`, `Timeline` |
| All Posts, Pages, Users | `ListTable`, `QuickEdit`, `FilterLinks`, `SearchBox` |
| Edit Post | `EditorLayout`, `TitleInput`, `Permalink`, `ClassicEditor`, `PublishBox`, `CategoryBox`, `TagInput`, `FeaturedImage`, `useAutosave()`, `PostLockDialog` |
| Revisions | `RevisionCompare` |
| Media Library | `MediaGrid`, `MediaPicker`, `FileDrop`, `AttachmentDetails`, `ImageEditor`, `GalleryPicker` |
| Comments | `CommentItem`, `RowActions` |
| Menus | `SortableList` |
| Widgets | `WidgetAreas` |
| Customizer | `Customizer` |
| Themes and Plugins | `ThemeCard`, `ExtensionCard`, `ListTable`, `CodeEditor` |
| Site Health | `SiteHealth` |
| Settings and Profile | `SettingsTable`, `Field`, `SchemePicker` |

![Dashboard boxes, quick edit, revisions, image editor, customizer and widget areas](https://raw.githubusercontent.com/eyupfidan/classic-admin/main/docs/images/screens.webp)

## Components

![Editor, notices, list table, publish box, color picker, calendar, menus and cards](https://raw.githubusercontent.com/eyupfidan/classic-admin/main/docs/images/components.webp)

| Group | Components |
| --- | --- |
| Basics | Button, ButtonGroup, SplitButton, Icon, Badge, CountBubble, Avatar, Kbd, Spinner, ProgressBar, Skeleton |
| Forms | Field, SettingsTable, TextInput, Textarea, Select, Checkbox, CheckboxGroup, RadioGroup, Switch, NumberInput, Slider, PasswordInput, SearchBox, Combobox, TagInput, DateInput, Calendar, ColorPicker, FileDrop, SchemePicker |
| Layout | ClassicProvider, AdminShell, AdminBar, AdminBarItem, AdminMenu, LoginScreen, PageHeader, ScreenMeta, PostBox, Card, CardGrid, EditorLayout, WelcomePanel |
| Navigation | Tabs, FilterLinks, Pagination, Breadcrumbs, Stepper, Accordion, DropdownMenu, CommandPalette |
| Data | ListTable, QuickEdit, RowActions, SortableList, TreeView, GlanceList, MetaList, Timeline, CommentItem, ExtensionCard, ThemeCard, Rating, CodeBlock |
| Feedback | Notice, Modal, Drawer, ConfirmDialog, Popover, Tooltip, Tour, EmptyState, `useToast()`, `useConfirm()` |
| Writing | ClassicEditor, TitleInput, Permalink, PublishBox, CategoryBox, FeaturedImage, MediaGrid, MediaPicker, AttachmentDetails, ImageEditor, GalleryPicker, RevisionCompare, AutosaveStatus, PostLockDialog, Article, `useAutosave()` |
| Site | BoxBoard, WidgetAreas, Customizer, CodeEditor, SiteHealth |

The [live showcase](https://eyupfidan.github.io/classic-admin/) has an example, the code and the props of each one, all 349 icons, and a working [sample panel](https://eyupfidan.github.io/classic-admin/#/panel). To run it on your computer:

```sh
npm install
npm run dev
```

## Start a new panel

The [starter](starter) is a small CMS panel with a login, posts, media and settings:

```sh
npx degit eyupfidan/classic-admin/starter my-admin
cd my-admin
npm install
npm run dev
```

It runs right away and keeps its data in the browser. All reading and saving is in one file, [src/api.js](starter/src/api.js); replace its functions with calls to your backend. Until you do, it lets anyone log in.

## Add it to an existing app

Requires React 19.

```sh
npm install classic-admin
```

```jsx
import { ClassicProvider, Button, useToast } from 'classic-admin';
import 'classic-admin/style.css';

function Save() {
  const toast = useToast();
  return <Button variant="primary" onClick={() => toast('Saved.')}>Save</Button>;
}

export default function App() {
  return (
    <ClassicProvider>
      <Save />
    </ClassicProvider>
  );
}
```

`ClassicProvider` carries the styles, language, color scheme, toasts and confirmation dialogs. Put it once around your app.

Two rules hold everywhere:

- `onChange` receives the **value** first, not the event: `<TextInput onChange={setTitle} />`.
- Form controls work controlled (`value`) and uncontrolled (`defaultValue`).

## Build your CMS panel

A small but complete panel with a post list, an editor and saving through your own API:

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
      <PageHeader title="Posts" actions={<Button onClick={() => onEdit(null)}>Add New Post</Button>} />
      <ListTable
        rows={posts}
        pageSize={20}
        columns={[
          { key: 'title', label: 'Title', sortable: true },
          { key: 'status', label: 'Status' },
        ]}
        rowActions={(post) => [{ label: 'Edit', onClick: () => onEdit(post) }]}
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
      toast('Saved.', { type: 'success' });
    } catch {
      toast('Could not save. Try again.', { type: 'error' });
    }
  };
  return (
    <>
      <PageHeader title={post.id ? 'Edit Post' : 'Add New Post'} />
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
    <ClassicProvider>
      <AdminShell
        bar={<AdminBar><AdminBarItem icon="admin-home">My Site</AdminBarItem></AdminBar>}
        menu={
          <AdminMenu
            current={page}
            onNavigate={(id) => (id === 'new' ? edit(null) : setPage(id))}
            items={[
              {
                id: 'posts',
                label: 'Posts',
                icon: 'admin-post',
                children: [{ id: 'posts', label: 'All Posts' }, { id: 'new', label: 'Add New Post' }],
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

The [starter](starter) adds a login, categories, media and settings to this. For comments, menus and users, see the sample panel in [demo/panel](demo/panel).

Before you go live, your backend has to check who is logged in, what they may do, and the HTML they send.

## Common tasks

The [guide](https://eyupfidan.github.io/classic-admin/#/guide) walks through these with live examples.

**A form field with an error message**

```jsx
<Field label="Site Title" error={error} required>
  <TextInput value={title} onChange={setTitle} />
</Field>
```

**A list with status filters, bulk actions and paging**

```jsx
<FilterLinks value={filter} onChange={setFilter} items={[{ id: 'all', label: 'All', count: 12 }, { id: 'draft', label: 'Drafts', count: 3 }]} />
<ListTable
  rows={posts}
  pageSize={20}
  columns={[{ key: 'title', label: 'Title', sortable: true }, { key: 'author', label: 'Author' }]}
  rowActions={(post) => [{ label: 'Edit', onClick: () => edit(post) }]}
  bulkActions={[{ value: 'trash', label: 'Move to Trash' }]}
  onBulkAction={(action, ids) => trash(ids)}
/>
```

**Ask first, then report**

```jsx
const confirm = useConfirm();
const toast = useToast();

const emptyTrash = async () => {
  if (await confirm({ title: 'Empty the Trash?', confirmLabel: 'Empty Trash', danger: true })) {
    await api.emptyTrash();
    toast('Trash emptied.', { type: 'success' });
  }
};
```

**Insert an image into the editor**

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

The types come with the package. Every component has a props type, and `ListTable` knows your rows:

```tsx
import { ListTable, type Column } from 'classic-admin';

type Post = { id: number; title: string; words: number };

const columns: Column<Post>[] = [
  { key: 'title', label: 'Title', sortable: true },
  { key: 'words', label: 'Words', render: (post) => post.words.toLocaleString() },
];

<ListTable rows={posts} columns={columns} />
```

## Editing in the list, saving while typing

`quickEdit` opens a form inside the row, `bulkEdit` one for all checked rows:

```jsx
<ListTable
  rows={posts}
  columns={columns}
  quickEdit={(post, close) => (
    <QuickEdit onCancel={close} onSave={async (data) => { await api.rename(post.id, data.get('title')); close(); }}>
      <Field label="Title"><TextInput name="title" defaultValue={post.title} /></Field>
    </QuickEdit>
  )}
/>
```

`useAutosave` waits for a pause, saves, and tries again after a failure:

```jsx
const autosave = useAutosave(draft, (value) => api.saveDraft(value));

<ClassicEditor value={draft} onChange={setDraft} status={<AutosaveStatus status={autosave.status} savedAt={autosave.savedAt} />} />
```

The editor can insert "Read more" lines and page breaks. `splitContent(html)` gives you the teaser and the pages for your site. Galleries are plain HTML; outside of `Article`, style the class `cl-gallery` on your site.

## Color schemes

![The nine color schemes: Default, Light, Modern, Blue, Coffee, Ectoplasm, Midnight, Ocean and Sunrise](https://raw.githubusercontent.com/eyupfidan/classic-admin/main/docs/images/color-schemes.webp)

```jsx
<ClassicProvider scheme="midnight">
```

For your own colors, override the variables from [src/styles/tokens.css](src/styles/tokens.css):

```css
.cl {
  --cl-accent: #7a1f5c;
  --cl-accent-hover: #5f1748;
}
```

## Languages

```jsx
<ClassicProvider locale="tr">
```

Add any other language. Texts you leave out stay English; dates, numbers, sorting and upper case follow `code`. Set `dir: 'rtl'` for right-to-left languages.

```jsx
import { ClassicProvider, defineLocale } from 'classic-admin';

const de = defineLocale({ code: 'de', publish: 'Veröffentlichen', saveDraft: 'Entwurf speichern' });

<ClassicProvider locale={de}>
```

All keys are in [src/locales/en.js](src/locales/en.js). To change single texts, use `strings={{ publish: 'Go live' }}`.

## On phones

![Editor, menu and list table on a phone](https://raw.githubusercontent.com/eyupfidan/classic-admin/main/docs/images/mobile.webp)

The menu becomes a drawer, the sidebar moves below the editor, and table rows open one by one.

## Good to know

- ClassicEditor returns HTML cleaned with DOMPurify. Check it on your server as well; a browser filter is not a security boundary.
- ClassicEditor uses the browser's own editing commands. Undo does not cover the indent buttons, and pasted text loses its foreign styles.
- Articles render on the client only, because cleaning HTML needs a browser DOM.

## Development

```sh
npm run dev             # showcase with live reload
npm test                # tests
npm run build           # library and types, to dist/
npm run test:types      # checks the types, after a build
npm run build:showcase  # static showcase, to showcase/; opens with a double click
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for adding languages and components, and [CHANGELOG.md](CHANGELOG.md) for what is new.

## License

[GPL-2.0-or-later](LICENSE), because styles, colors and Dashicons come from WordPress. Sources and photo credits are in [NOTICE.md](NOTICE.md). Classic Admin is independent work, not an official WordPress product.
