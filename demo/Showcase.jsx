import { useEffect, useMemo, useState } from 'react';
import {
  AdminBar,
  AdminBarItem,
  AdminMenu,
  AdminShell,
  Badge,
  Button,
  Card,
  CardGrid,
  CodeBlock,
  CommandPalette,
  Icon,
  iconNames,
  PageHeader,
  SchemePicker,
  SearchBox,
  useToast,
  WelcomePanel,
} from '../src/index.js';
import { groups, original } from './catalog.js';
import { api, exampleCode } from './docs.js';
import { chapters, Guide, rich } from './Guide.jsx';
import { useL, useLang } from './i18n.js';
import { Preferences } from './Preferences.jsx';

function PropTable({ name }) {
  const L = useL();
  const props = api[name]?.props ?? [];
  if (!props.length) return null;
  return (
    <table className="cl-table is-striped">
      <caption>{name}</caption>
      <thead>
        <tr>
          <th scope="col" style={{ width: '18%' }}>{L('Prop', 'Özellik')}</th>
          <th scope="col" style={{ width: '34%' }}>{L('Type', 'Tür')}</th>
          <th scope="col">{L('Description', 'Açıklama')}</th>
        </tr>
      </thead>
      <tbody>
        {props.map((prop) => (
          <tr key={prop.name}>
            <td>
              <code>{prop.name}</code>
              {prop.required && <span title={L('Required', 'Zorunlu')}> *</span>}
            </td>
            <td>
              <code>
                {prop.type}
                {prop.initial && ` = ${prop.initial}`}
              </code>
            </td>
            <td>{rich(prop.text)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Item({ entry }) {
  const L = useL();
  const lang = useLang();
  const [open, setOpen] = useState(null);
  const { names, Example, white, tr, code } = entry;
  const documented = names.filter((name) => api[name]?.props.length);
  const text = names.map((name) => api[name]?.text).filter(Boolean).join(' ') || L('A short message at the bottom of the screen.', tr);
  const toggle = (what) => setOpen(open === what ? null : what);
  return (
    <section className="demo-item" id={entry.id}>
      <h2>
        {names.join(', ')} {!original.has(names[0]) && <Badge type="info">{L('New design', 'Yeni tasarım')}</Badge>}
      </h2>
      <p>{rich(lang === 'tr' ? tr : text)}</p>
      <div className={white ? 'demo-stage is-white' : 'demo-stage'}>
        <Example />
      </div>
      <div className="demo-toggles">
        <Button variant="link" aria-expanded={open === 'code'} onClick={() => toggle('code')}>
          {L('Code', 'Kod')}
        </Button>
        {documented.length > 0 && (
          <Button variant="link" aria-expanded={open === 'props'} onClick={() => toggle('props')}>
            {L('Props', 'Özellikler')}
          </Button>
        )}
      </div>
      {open === 'code' && <CodeBlock code={code ?? exampleCode(Example, lang)} label={names[0]} />}
      {open === 'props' && documented.map((name) => <PropTable key={name} name={name} />)}
    </section>
  );
}

const screens = [
  ['Login', 'Giriş', 'LoginScreen'],
  ['Admin bar and menu', 'Üst çubuk ve menü', 'AdminShell AdminBar AdminMenu'],
  ['Dashboard', 'Başlangıç', 'BoxBoard WelcomePanel Card GlanceList Timeline'],
  ['All Posts, Pages, Users', 'Tüm yazılar, sayfalar, kullanıcılar', 'ListTable QuickEdit FilterLinks SearchBox'],
  ['Edit Post', 'Yazıyı düzenle', 'EditorLayout TitleInput Permalink ClassicEditor PublishBox CategoryBox TagInput FeaturedImage AutosaveStatus PostLockDialog'],
  ['Revisions', 'Sürümler', 'RevisionCompare'],
  ['Media Library', 'Ortam kütüphanesi', 'MediaGrid MediaPicker FileDrop AttachmentDetails ImageEditor GalleryPicker'],
  ['Comments', 'Yorumlar', 'CommentItem RowActions'],
  ['Menus', 'Menüler', 'SortableList'],
  ['Widgets', 'Bileşenler', 'WidgetAreas'],
  ['Customizer', 'Özelleştirici', 'Customizer'],
  ['Themes and Plugins', 'Temalar ve eklentiler', 'ThemeCard ExtensionCard CodeEditor'],
  ['Site Health', 'Site sağlığı', 'SiteHealth'],
  ['Settings and Profile', 'Ayarlar ve profil', 'SettingsTable Field SchemePicker'],
];

function Start({ go, scheme, setScheme }) {
  const L = useL();
  return (
    <>
      <PageHeader title={L('Classic Admin', 'Klasik Admin')} />
      <WelcomePanel
        title={L('Build your own CMS with the admin people already know', 'Herkesin bildiği panelle kendi CMS’inizi kurun')}
        text={L(
          'The classic WordPress admin as React components, in front of any backend. This site is built with them.',
          'Klasik WordPress paneli React bileşenleri olarak, istediğiniz altyapının önünde. Bu site de onlarla yapıldı.',
        )}
      >
        <div>
          <h3>{L('Try the sample panel', 'Örnek paneli deneyin')}</h3>
          <p>{L('Write a post, add media, change settings. Everything stays in your browser.', 'Yazı yazın, görsel ekleyin, ayarları değiştirin. Her şey tarayıcınızda kalır.')}</p>
          <Button variant="primary" onClick={() => go('panel')}>
            {L('Open panel', 'Paneli aç')}
          </Button>
        </div>
        <div>
          <h3>{L('Learn how to use it', 'Kullanımını öğrenin')}</h3>
          <p>{L('From installing it to saving posts through your own API.', 'Kurulumdan, yazıları kendi API’nizle kaydetmeye kadar.')}</p>
          <Button onClick={() => go('guide')}>{L('Read the guide', 'Rehberi oku')}</Button>
        </div>
        <div>
          <h3>{L('Browse the components', 'Bileşenlere göz atın')}</h3>
          <p>{L('Live examples with code and props.', 'Kodu ve özellikleriyle canlı örnekler.')}</p>
          <Button onClick={() => go('basics')}>{L('See components', 'Bileşenleri gör')}</Button>
        </div>
      </WelcomePanel>
      <div className="demo-install">
        <CodeBlock code="npm install classic-admin" label={L('Install command', 'Kurulum komutu')} />
        <a className="cl-link" href="https://www.npmjs.com/package/classic-admin">
          {L('View on npm', 'npm sayfası')}
        </a>
      </div>
      <CardGrid min={400}>
        <Card title={L('Which screen are you building?', 'Hangi ekranı yapıyorsunuz?')}>
          <dl className="demo-screens">
            {screens.map(([en, tr, names]) => (
              <div key={en}>
                <dt>{L(en, tr)}</dt>
                <dd>{names.split(' ').map((name) => <span key={name}>{rich(`\`${name}\``)} </span>)}</dd>
              </div>
            ))}
          </dl>
        </Card>
        <Card title={L('Color schemes', 'Renk düzenleri')}>
          <SchemePicker value={scheme} onChange={setScheme} />
        </Card>
      </CardGrid>
    </>
  );
}

function Icons() {
  const L = useL();
  const toast = useToast();
  const [query, setQuery] = useState('');
  const found = iconNames.filter((name) => name.includes(query.toLowerCase()));
  return (
    <>
      <PageHeader title={L('Icons', 'Simgeler')} />
      <p className="demo-intro">
        {L('Click an icon to copy its code.', 'Kodunu kopyalamak için simgeye tıklayın.')} {found.length} / {iconNames.length}
      </p>
      <SearchBox live placeholder={L('Search icons', 'Simge ara')} label={L('Search icons', 'Simge ara')} onSearch={setQuery} style={{ maxWidth: 320 }} />
      <div className="demo-icons">
        {found.map((name) => (
          <button
            key={name}
            type="button"
            onClick={async () => {
              const code = `<Icon name="${name}" />`;
              try {
                await navigator.clipboard.writeText(code);
                toast(L('Copied: ', 'Kopyalandı: ') + code, { type: 'success' });
              } catch {
                toast(code);
              }
            }}
          >
            <Icon name={name} size={28} />
            {name}
          </button>
        ))}
      </div>
    </>
  );
}

export function Showcase({ group: groupId, item, go, lang, setLang, scheme, setScheme }) {
  const L = useL();
  const [palette, setPalette] = useState(false);
  const group = groups.find((g) => g.id === groupId);
  const title = (g) => (lang === 'tr' ? g.tr : g.en);

  useEffect(() => {
    document.title = `${group ? title(group) : { icons: L('Icons', 'Simgeler'), guide: L('How to use it', 'Nasıl kullanılır') }[groupId] ?? L('Start', 'Başlangıç')} ‹ ${L('Classic Admin', 'Klasik Admin')}`;
    if (item) document.getElementById(item)?.scrollIntoView();
  }, [groupId, item, lang]);

  const menu = [
    { id: 'start', label: L('Start', 'Başlangıç'), icon: 'dashboard' },
    { id: 'panel', label: L('Sample panel', 'Örnek panel'), icon: 'welcome-widgets-menus' },
    {
      id: 'guide',
      label: L('How to use it', 'Nasıl kullanılır'),
      icon: 'book',
      children: chapters.map((chapter) => ({ id: `guide/${chapter.id}`, label: L(chapter.en, chapter.tr) })),
    },
    { type: 'separator' },
    ...groups.map((g) => ({
      id: g.id,
      label: title(g),
      icon: g.icon,
      children: g.items.map((entry) => ({ id: `${g.id}/${entry.id}`, label: entry.names[0] })),
    })),
    { id: 'icons', label: L('Icons', 'Simgeler'), icon: 'star-filled' },
  ];
  const commands = useMemo(
    () => [
      ...groups.flatMap((g) =>
        g.items.flatMap((entry) =>
          entry.names.map((name) => ({
            id: name,
            group: title(g),
            label: name,
            icon: g.icon,
            onSelect: () => go(`${g.id}/${entry.id}`),
          })),
        ),
      ),
      ...chapters.map((chapter) => ({
        id: `guide/${chapter.id}`,
        group: L('How to use it', 'Nasıl kullanılır'),
        label: L(chapter.en, chapter.tr),
        icon: 'book',
        onSelect: () => go(`guide/${chapter.id}`),
      })),
      { id: 'icons', label: L('Icons', 'Simgeler'), icon: 'star-filled', onSelect: () => go('icons') },
      { id: 'panel', label: L('Sample panel', 'Örnek panel'), icon: 'welcome-widgets-menus', onSelect: () => go('panel') },
    ],
    [lang, go],
  );

  return (
    <AdminShell
      bar={
        <AdminBar end={<Preferences {...{ lang, setLang, scheme, setScheme }} />}>
          <AdminBarItem icon="layout" onClick={() => go('')}>
            {L('Classic Admin', 'Klasik Admin')}
          </AdminBarItem>
          <AdminBarItem icon="search" compact aria-label={L('Find a component', 'Bileşen bul')} onClick={() => setPalette(true)}>
            {L('Find', 'Bul')} (Ctrl+K)
          </AdminBarItem>
          <AdminBarItem icon="editor-code" compact href="https://github.com/eyupfidan/classic-admin">
            GitHub
          </AdminBarItem>
        </AdminBar>
      }
      menu={<AdminMenu items={menu} current={item && (group || groupId === 'guide') ? `${groupId}/${item}` : groupId} onNavigate={(id) => go(id === 'start' ? '' : id)} />}
      footer={L('Independent work, not an official WordPress product.', 'Bağımsız bir çalışmadır, resmî bir WordPress ürünü değildir.')}
    >
      {group ? (
        <div key={lang + group.id}>
          <PageHeader title={title(group)} />
          {group.items.map((entry) => (
            <Item key={entry.id} entry={entry} />
          ))}
        </div>
      ) : groupId === 'icons' ? (
        <Icons />
      ) : groupId === 'guide' ? (
        <Guide key={lang} go={go} />
      ) : (
        <Start go={go} scheme={scheme} setScheme={setScheme} />
      )}
      {/* The CommandPalette example owns the shortcut on its own page. */}
      <CommandPalette
        open={palette}
        onOpenChange={setPalette}
        commands={commands}
        hotkey={groupId !== 'navigation'}
        placeholder={L('Find a component…', 'Bileşen bul…')}
      />
    </AdminShell>
  );
}
