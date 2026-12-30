// Compiled, never run: `npm run test:types` checks the generated declarations against real code.
import { useRef, useState } from 'react';
import {
  AdminBar,
  AdminBarItem,
  AdminMenu,
  AdminShell,
  type Attachment,
  AttachmentDetails,
  AutosaveStatus,
  type BoardLayout,
  BoxBoard,
  Button,
  Checkbox,
  CodeEditor,
  Customizer,
  galleryHTML,
  GalleryPicker,
  ImageEditor,
  PostLockDialog,
  QuickEdit,
  RevisionCompare,
  SiteHealth,
  splitContent,
  Tour,
  useAutosave,
  WidgetAreas,
  type Widget,
  ClassicEditor,
  type ClassicEditorHandle,
  ClassicProvider,
  type Column,
  Combobox,
  defineLocale,
  DropdownMenu,
  EditorLayout,
  Field,
  FilterLinks,
  Icon,
  iconNames,
  ListTable,
  LoginScreen,
  MediaPicker,
  Modal,
  NumberInput,
  PasswordInput,
  Popover,
  PublishBox,
  SchemePicker,
  type SchemeName,
  Select,
  SortableList,
  SplitButton,
  Tabs,
  TextInput,
  TitleInput,
  useConfirm,
  useStrings,
  useToast,
} from 'classic-admin';
import 'classic-admin/style.css';

interface Post {
  id: number;
  title: string;
  status: 'draft' | 'published';
  words: number;
}
const columns: Column<Post>[] = [
  { key: 'title', label: 'Title', sortable: true },
  { key: 'words', label: 'Words', align: 'end', sortValue: (post) => post.words, render: (post) => post.words.toFixed(0) },
];
const de = defineLocale({ code: 'de', publish: 'Veröffentlichen', statuses: { draft: 'Entwurf' }, items: (n) => `${n} Einträge` });

export function App({ posts }: { posts: Post[] }) {
  const editor = useRef<ClassicEditorHandle>(null);
  const toast = useToast();
  const confirm = useConfirm();
  const t = useStrings();
  const [title, setTitle] = useState('');
  const [count, setCount] = useState<number | null>(null);
  const [scheme, setScheme] = useState<SchemeName>('default');
  const [city, setCity] = useState<string | null>(null);
  const [menu, setMenu] = useState([{ id: 1, label: 'Home', url: '/', depth: 0 }]);
  const files = [{ id: 1, src: 'a.jpg', alt: '', size: 10 }];
  const remove = async () => {
    const yes: boolean = await confirm({ title: 'Delete?', danger: true });
    if (yes) toast(t.items(3), { type: 'success', action: { label: 'Undo', onClick: () => {} } });
  };
  return (
    <ClassicProvider locale={de} scheme={scheme} strings={{ saveDraft: 'Merken' }} style={{ minHeight: 0 }}>
      <AdminShell
        bar={<AdminBar end="x"><AdminBarItem icon="admin-home" href="/" target="_blank">Site</AdminBarItem></AdminBar>}
        menu={<AdminMenu current="a" onNavigate={(id) => id.trim()} items={[{ id: 'a', label: 'A', count: 2, children: [{ id: 'b', label: 'B' }] }, { type: 'separator' }]} />}
      >
        <FilterLinks items={[{ id: 'all', label: 'All' }]} defaultValue="all" />
        <ListTable<Post>
          rows={posts}
          columns={columns}
          rowActions={(post) => [{ label: post.title, onClick: remove, danger: true }]}
          bulkActions={[{ value: 'x', label: 'X' }]}
          onBulkAction={(action, ids) => [action, ...ids]}
          defaultSort={{ key: 'title', dir: 'asc' }}
        />
        <EditorLayout sidebar={<PublishBox status="draft" onSave={(status) => status === 'draft'} onVisibilityChange={(v) => v === 'private'} />}>
          <TitleInput value={title} onChange={setTitle} maxLength={80} />
          <ClassicEditor ref={editor} onAddMedia={() => editor.current?.insertHTML('<b>x</b>')} />
        </EditorLayout>
        <Field label="Title" error={title ? undefined : 'Missing'} required>
          <TextInput value={title} onChange={(value, event) => setTitle(value + event.currentTarget.value)} data-autofocus aria-label="x" />
        </Field>
        <NumberInput value={count} onChange={setCount} min={0} />
        <PasswordInput meter autoComplete="new-password" strength={(p) => (p.length > 9 ? 3 : 0)} />
        <Combobox options={['a', { value: 'b', label: 'B', hint: 'h' }]} value={city} onChange={setCity} />
        <Select options={['a', 'b']} onChange={(value) => value.length} />
        <Checkbox label="x" onChange={(checked) => checked === true} />
        <SchemePicker value={scheme} onChange={setScheme} />
        <SortableList items={menu} onChange={setMenu} maxDepth={2} renderDetails={(item) => item.url} />
        <MediaPicker open onClose={() => {}} items={files} onSelect={(file) => file.alt.length + file.size} onUpload={(list) => list[0]?.name} />
        <Popover trigger={<Button>Open</Button>} placement="bottom-end">{(close) => <Button onClick={close}>x</Button>}</Popover>
        <DropdownMenu trigger={<Button icon="edit" aria-label="More" />} items={[{ label: 'A', onSelect: () => {} }, { type: 'separator' }]} />
        <SplitButton onClick={(event) => event.currentTarget.blur()} actions={[{ label: 'B' }]}>A</SplitButton>
        <Tabs tabs={[{ id: 'a', label: 'A', content: <i /> }]} defaultValue="a" />
        <Modal open title="x" onClose={() => {}} footer={<Icon name={iconNames[0]} />} />
        <LoginScreen siteName="x" onLogin={async ({ username, remember }) => (remember ? username : undefined)} onForgotPassword={() => {}} />

        <NewScreens posts={posts} />

        {/* @ts-expect-error wrong variant */}
        <Button variant="huge" />
        {/* @ts-expect-error onSave is required */}
        <PublishBox status="draft" />
        {/* @ts-expect-error the value comes first, not the event */}
        <TextInput onChange={(event) => event.target.value} />
        {/* @ts-expect-error unknown property of a row */}
        <ListTable rows={posts} columns={[{ key: 'x', label: 'X', render: (post) => post.nothing }]} />
        {/* @ts-expect-error unknown prop */}
        <Modal open title="x" onClose={() => {}} huge />
      </AdminShell>
    </ClassicProvider>
  );
}

function NewScreens({ posts }: { posts: Post[] }) {
  const [layout, setLayout] = useState<BoardLayout>({ columns: [['a'], []] });
  const [widgets, setWidgets] = useState<Record<string, Widget[]>>({});
  const [file, setFile] = useState<Attachment | null>(null);
  const [draft, setDraft] = useState({ title: '', body: '' });
  const { status, savedAt, flush, reset } = useAutosave(draft, async (value) => value.title.trim(), { delay: 1000 });
  const versions = [{ id: 1, date: '2026-01-01', author: 'Ada', title: 'a', body: 'b' }];
  const teaser: string | null = splitContent(draft.body).teaser;
  return (
    <>
      <AutosaveStatus status={status} savedAt={savedAt} onClick={() => flush().then((ok) => ok && reset(draft))} />
      <ListTable
        rows={posts}
        columns={columns}
        quickEdit={(post, close) => (
          <QuickEdit onSave={async (data) => (data.get('title') ? close() : undefined)} onCancel={close}>
            {post.title}
          </QuickEdit>
        )}
        bulkEdit={(rows, close) => <QuickEdit title={`${rows[0]?.words}`} onSave={close} onCancel={close}>x</QuickEdit>}
        rowTone={(post) => (post.status === 'draft' ? 'warning' : undefined)}
        rowNotice={(post) => post.title}
      />
      <BoxBoard boxes={[{ id: 'a', title: 'A', content: teaser }]} layout={layout} onChange={setLayout} columns={3} />
      <WidgetAreas available={[{ type: 'text', title: 'Text' }]} areas={[{ id: 'side', title: 'Side' }]} value={widgets} onChange={setWidgets} renderSettings={(widget, update) => <Button onClick={() => update({ title: 'x' })}>{widget.id}</Button>} />
      <RevisionCompare revisions={versions} fields={[{ key: 'body', label: 'Body' }]} onRestore={(version) => setDraft({ title: version.title, body: version.body })} />
      <CodeEditor language="css" value={draft.body} onChange={(body) => setDraft({ ...draft, body })} />
      <ImageEditor src="a.jpg" onSave={(blob, size) => console.log(blob.size, size.width)} onCancel={() => {}} />
      <GalleryPicker open onClose={() => {}} items={[{ id: 1, src: 'a.jpg' }]} onInsert={(items, count) => galleryHTML(items, count)} />
      <AttachmentDetails item={file} onClose={() => setFile(null)} onChange={(patch) => setFile((old) => old && { ...old, ...patch })} />
      <PostLockDialog open name="Ada" onBack={() => {}} />
      <Tour open steps={[{ target: '#a', title: 'A', content: 'B', placement: 'right-start' }]} onClose={(finished) => finished === true} />
      <Customizer title="x" sections={[{ id: 'a', title: 'A', content: 'b' }]} preview={<i />} onPublish={() => {}} onClose={() => {}} />
      <SiteHealth checks={[{ id: 'a', title: 'A', state: 'good', description: 'x' }]} />
      {/* @ts-expect-error unknown field of a version */}
      <RevisionCompare revisions={versions} fields={[{ key: 'nothing', label: 'x' }]} />
      {/* @ts-expect-error unknown state */}
      <SiteHealth checks={[{ id: 'a', title: 'A', state: 'bad', description: 'x' }]} />
    </>
  );
}
