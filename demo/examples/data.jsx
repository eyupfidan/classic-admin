import { useState } from 'react';
import {
  Badge,
  Button,
  CardGrid,
  Card,
  CodeBlock,
  CommentItem,
  ExtensionCard,
  Field,
  formatDate,
  GlanceList,
  ListTable,
  Notice,
  QuickEdit,
  Select,
  MetaList,
  Rating,
  SortableList,
  TextInput,
  ThemeCard,
  Timeline,
  TreeView,
  useToast,
} from '../../src/index.js';
import { useL, useLang } from '../i18n.js';

export function ListTableExample() {
  const L = useL();
  const lang = useLang();
  const toast = useToast();
  const [rows, setRows] = useState([
    { id: 1, title: 'Kapadokya', author: 'Deniz', status: 'draft', date: '2026-12-28', words: 89 },
    { id: 2, title: 'İstanbul', author: 'Ada', status: 'published', date: '2026-12-17', words: 412 },
    { id: 3, title: 'Çeşme', author: 'Deniz', status: 'published', date: '2026-12-09', words: 230 },
    { id: 4, title: 'Zeugma', author: 'Ege', status: 'draft', date: '2026-11-30', words: 640 },
    { id: 5, title: 'Assos', author: 'Ada', status: 'published', date: '2026-11-22', words: 155 },
  ]);
  return (
    <ListTable
      label={L('Posts', 'Yazılar')}
      rows={rows}
      pageSize={3}
      defaultSort={{ key: 'date', dir: 'desc' }}
      columns={[
        { key: 'title', label: L('Title', 'Başlık'), width: '40%', sortable: true, render: (r) => <Button variant="link" className="cl-row-title">{r.title}</Button> },
        { key: 'author', label: L('Author', 'Yazar'), sortable: true },
        {
          key: 'status',
          label: L('Status', 'Durum'),
          render: (r) => (r.status === 'draft' ? <Badge>{L('Draft', 'Taslak')}</Badge> : <Badge type="success">{L('Published', 'Yayımlandı')}</Badge>),
        },
        { key: 'words', label: L('Words', 'Sözcük'), sortable: true, align: 'end' },
        { key: 'date', label: L('Date', 'Tarih'), sortable: true, render: (r) => formatDate(r.date, lang) },
      ]}
      rowActions={(row) => [
        { label: L('Edit', 'Düzenle'), onClick: () => toast(row.title) },
        { label: L('Trash', 'Çöp'), danger: true, onClick: () => setRows(rows.filter((r) => r !== row)) },
      ]}
      bulkActions={[{ value: 'trash', label: L('Move to Trash', 'Çöpe taşı') }]}
      onBulkAction={(action, ids) => setRows(rows.filter((r) => !ids.includes(r.id)))}
    />
  );
}

export function QuickEditExample() {
  const L = useL();
  const toast = useToast();
  const [plugins, setPlugins] = useState([
    { id: 1, name: L('Contact Form', 'İletişim formu'), active: true, version: '2.1', update: '2.2' },
    { id: 2, name: L('Image Slider', 'Görsel kaydırıcı'), active: false, version: '1.4' },
    { id: 3, name: L('Site Map', 'Site haritası'), active: true, version: '3.0' },
  ]);
  const change = (ids, patch) => setPlugins(plugins.map((plugin) => (ids.includes(plugin.id) ? { ...plugin, ...patch } : plugin)));
  const states = [
    { value: 'on', label: L('Active', 'Etkin') },
    { value: 'off', label: L('Inactive', 'Etkin değil') },
  ];
  const form = (rows, close) => (
    <QuickEdit
      title={rows.length > 1 ? L(`${rows.length} plugins`, `${rows.length} eklenti`) : undefined}
      onCancel={close}
      onSave={(data) => {
        change(rows.map((row) => row.id), { active: data.get('state') === 'on', ...(data.get('name') && { name: data.get('name') }) });
        close();
        toast(L('Updated.', 'Güncellendi.'), { type: 'success' });
      }}
    >
      {rows.length === 1 && (
        <Field label={L('Name', 'Ad')}>
          <TextInput name="name" width="full" defaultValue={rows[0].name} />
        </Field>
      )}
      <Field label={L('Status', 'Durum')}>
        <Select name="state" options={states} defaultValue={rows[0].active ? 'on' : 'off'} />
      </Field>
    </QuickEdit>
  );
  return (
    <ListTable
      label={L('Plugins', 'Eklentiler')}
      rows={plugins}
      columns={[
        { key: 'name', label: L('Plugin', 'Eklenti'), width: '60%', render: (plugin) => <strong>{plugin.name}</strong> },
        { key: 'version', label: L('Version', 'Sürüm') },
      ]}
      rowTone={(plugin) => (plugin.active ? 'active' : undefined)}
      rowNotice={(plugin) =>
        plugin.update && (
          <Notice type="warning" alt>
            {L(`Version ${plugin.update} is available.`, `${plugin.update} sürümü hazır.`)}{' '}
            <Button variant="link" onClick={() => change([plugin.id], { version: plugin.update, update: undefined })}>
              {L('Update now', 'Şimdi güncelle')}
            </Button>
          </Notice>
        )
      }
      quickEdit={(plugin, close) => form([plugin], close)}
      bulkEdit={form}
    />
  );
}

export function SortableListExample() {
  const L = useL();
  const [items, setItems] = useState([
    { id: 'home', label: L('Home', 'Ana sayfa'), type: L('Custom Link', 'Özel bağlantı') },
    { id: 'travel', label: L('Travel', 'Gezi'), type: L('Category', 'Kategori') },
    { id: 'cappadocia', label: L('Cappadocia', 'Kapadokya'), type: L('Tag', 'Etiket'), depth: 1 },
    { id: 'about', label: L('About', 'Hakkımızda'), type: L('Page', 'Sayfa') },
  ]);
  return (
    <SortableList
      items={items}
      onChange={setItems}
      maxDepth={2}
      renderDetails={(item) => (
        <Field label={L('Navigation Label', 'Dolaşım etiketi')}>
          <TextInput
            width="full"
            value={item.label}
            onChange={(label) => setItems(items.map((i) => (i.id === item.id ? { ...i, label } : i)))}
          />
        </Field>
      )}
    />
  );
}

export function TreeViewExample() {
  const L = useL();
  return (
    <TreeView
      className="demo-narrow"
      label={L('Theme files', 'Tema dosyaları')}
      defaultExpanded={['parts']}
      defaultValue="header"
      nodes={[
        { id: 'parts', label: 'template-parts', children: [{ id: 'header', label: 'header.php' }, { id: 'footer', label: 'footer.php' }] },
        { id: 'images', label: 'images', children: [{ id: 'logo', label: 'logo.png', icon: 'format-image' }] },
        { id: 'style', label: 'style.css' },
      ]}
    />
  );
}

export function GlanceExample() {
  const L = useL();
  return (
    <CardGrid min={240}>
      <Card title={L('At a Glance', 'Bir bakışta')}>
        <GlanceList
          items={[
            { icon: 'admin-post', label: L('24 Posts', '24 yazı'), href: '#/data' },
            { icon: 'admin-page', label: L('5 Pages', '5 sayfa'), href: '#/data' },
            { icon: 'admin-comments', label: L('61 Comments', '61 yorum'), href: '#/data' },
          ]}
        />
      </Card>
      <Card title={L('Details', 'Ayrıntılar')}>
        <MetaList
          items={[
            { icon: 'post-status', label: L('Status:', 'Durum:'), value: L('Draft', 'Taslak') },
            { icon: 'calendar', label: L('Publish:', 'Yayımla:'), value: L('immediately', 'hemen') },
          ]}
        />
      </Card>
    </CardGrid>
  );
}

export function TimelineExample() {
  const L = useL();
  return (
    <Timeline
      items={[
        { date: '2026-12-28T09:42:00', icon: 'edit', title: L('Draft saved', 'Taslak kaydedildi'), text: L('Three paragraphs changed.', 'Üç paragraf değişti.') },
        { date: '2026-12-28T09:10:00', icon: 'format-image', title: L('Featured image set', 'Öne çıkan görsel belirlendi') },
        { date: '2026-12-27T18:05:00', icon: 'plus', title: L('Post created', 'Yazı oluşturuldu') },
      ]}
    />
  );
}

export function CommentExample() {
  const L = useL();
  const [pending, setPending] = useState(true);
  return (
    <div className="cl-card" style={{ padding: 0 }}>
      <CommentItem
        author="Ada Yılmaz"
        date="2026-12-29T10:00:00"
        pending={pending}
        actions={[
          { label: pending ? L('Approve', 'Onayla') : L('Unapprove', 'Onayı kaldır'), onClick: () => setPending(!pending) },
          { label: L('Reply', 'Yanıtla') },
          { label: L('Spam', 'İstenmeyen'), danger: true },
        ]}
      >
        {L('Which hill did you take the first photo from?', 'İlk fotoğrafı hangi tepeden çektiniz?')}
      </CommentItem>
      <CommentItem author="Ege Demir" date="2026-12-28T16:20:00" actions={[{ label: L('Reply', 'Yanıtla') }]}>
        {L('Going there next month, thank you!', 'Gelecek ay gidiyoruz, teşekkürler!')}
      </CommentItem>
    </div>
  );
}

export function ExtensionCardExample() {
  const L = useL();
  const [state, setState] = useState('idle');
  const install = () => {
    setState('busy');
    setTimeout(() => setState('done'), 1200);
  };
  return (
    <CardGrid min={380}>
      <ExtensionCard
        name={L('Photo Map', 'Fotoğraf haritası')}
        icon="location-alt"
        description={L('Places your photos on a map using their location data.', 'Fotoğraflarınızı konum bilgisine göre haritaya yerleştirir.')}
        author="Rota"
        rating={4.5}
        reviews={1284}
        meta={L('Updated 2 weeks ago', '2 hafta önce güncellendi')}
        action={
          <Button busy={state === 'busy'} disabled={state === 'done'} onClick={install}>
            {state === 'done' ? L('Active', 'Etkin') : L('Install Now', 'Şimdi kur')}
          </Button>
        }
      />
      <ExtensionCard
        name={L('Travel Diary', 'Gezi günlüğü')}
        image="images/balonlar.jpg"
        description={L('Groups posts into trips and draws the route between them.', 'Yazıları gezilere göre gruplar ve aralarındaki rotayı çizer.')}
        author="Rota"
        rating={3.5}
        reviews={96}
        action={<Button>{L('Install Now', 'Şimdi kur')}</Button>}
      />
    </CardGrid>
  );
}

export function ThemeCardExample() {
  const L = useL();
  const toast = useToast();
  const [active, setActive] = useState('Vadi');
  return (
    <CardGrid min={230}>
      {[
        ['Vadi', 'images/kapadokya.jpg'],
        ['Göreme', 'images/goreme.jpg'],
        ['Balon', 'images/balonlar.jpg'],
      ].map(([name, image]) => (
        <ThemeCard
          key={name}
          name={name}
          image={image}
          active={active === name}
          onDetails={() => toast(name)}
          actions={active !== name && <Button onClick={() => setActive(name)}>{L('Activate', 'Etkinleştir')}</Button>}
        />
      ))}
    </CardGrid>
  );
}

export function RatingExample() {
  const [value, setValue] = useState(4);
  return (
    <div className="demo-row">
      <Rating value={3.5} count={128} />
      <Rating value={value} onChange={setValue} />
    </div>
  );
}

export function CodeBlockExample() {
  return <CodeBlock code={"add_action('init', 'rota_register_types');"} />;
}
