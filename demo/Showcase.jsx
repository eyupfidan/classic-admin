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
import { useL, useLang } from './i18n.js';
import { Preferences } from './Preferences.jsx';

const withCode = (text) => text.split('`').map((part, i) => (i % 2 ? <code key={i}>{part}</code> : part));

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
            <td>{withCode(prop.text)}</td>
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
      <p>{withCode(lang === 'tr' ? tr : text)}</p>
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
      {open === 'code' && <CodeBlock code={code ?? exampleCode(Example.name, lang)} label={names[0]} />}
      {open === 'props' && documented.map((name) => <PropTable key={name} name={name} />)}
    </section>
  );
}

function Start({ go, scheme, setScheme }) {
  const L = useL();
  const lang = useLang();
  const setup = `import { ClassicProvider, Button, useToast } from 'classic-admin';
import 'classic-admin/style.css';

function Save() {
  const toast = useToast();
  return (
    <Button variant="primary" onClick={() => toast('${L('Saved.', 'Kaydedildi.')}')}>
      ${L('Save', 'Kaydet')}
    </Button>
  );
}

export default function App() {
  return (
    <ClassicProvider${lang === 'tr' ? ' locale="tr"' : ''}>
      <Save />
    </ClassicProvider>
  );
}`;
  const language = `import { defineLocale, ClassicProvider } from 'classic-admin';

const de = defineLocale({
  code: 'de',
  publish: 'Veröffentlichen',
  saveDraft: 'Entwurf speichern',
});

<ClassicProvider locale={de}>…</ClassicProvider>`;
  return (
    <>
      <PageHeader title={L('Classic Admin', 'Klasik Admin')} />
      <WelcomePanel
        title={L('Build your own CMS with the admin people already know', 'Herkesin bildiği panelle kendi CMS’inizi kurun')}
        text={L(
          'The classic WordPress admin as React components, in front of any backend.',
          'Klasik WordPress paneli React bileşenleri olarak, istediğiniz altyapının önünde.',
        )}
      >
        <div>
          <h3>{L('Browse the components', 'Bileşenlere göz atın')}</h3>
          <p>{L('Live examples with code and props.', 'Kodu ve özellikleriyle canlı örnekler.')}</p>
          <Button variant="primary" onClick={() => go('basics')}>
            {L('Start with the basics', 'Temelden başlayın')}
          </Button>
        </div>
        <div>
          <h3>{L('Open the sample panel', 'Örnek paneli açın')}</h3>
          <p>{L('Posts, pages, media and settings: a starting point for yours.', 'Yazılar, sayfalar, ortam ve ayarlar: sizinki için başlangıç noktası.')}</p>
          <Button onClick={() => go('panel')}>{L('Open panel', 'Paneli aç')}</Button>
        </div>
      </WelcomePanel>
      <div style={{ height: 16 }} />
      <CardGrid min={400}>
        <Card title={L('Setup', 'Kurulum')}>
          <CodeBlock code={setup} label={L('Setup', 'Kurulum')} />
        </Card>
        <Card title={L('Color schemes', 'Renk düzenleri')}>
          <SchemePicker value={scheme} onChange={setScheme} />
        </Card>
        <Card title={L('Languages', 'Diller')}>
          <p style={{ marginBottom: 10 }}>
            {L(
              'English is the default and Turkish is included. Add any other language; missing texts stay English.',
              'Varsayılan dil İngilizce, Türkçe hazır gelir. İstediğiniz dili ekleyin; eksik metinler İngilizce kalır.',
            )}
          </p>
          <CodeBlock code={language} label={L('Languages', 'Diller')} />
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
    document.title = `${group ? title(group) : groupId === 'icons' ? L('Icons', 'Simgeler') : L('Start', 'Başlangıç')} ‹ ${L('Classic Admin', 'Klasik Admin')}`;
    if (item) document.getElementById(item)?.scrollIntoView();
  }, [groupId, item, lang]);

  const menu = [
    { id: 'start', label: L('Start', 'Başlangıç'), icon: 'dashboard' },
    { type: 'separator' },
    ...groups.map((g) => ({
      id: g.id,
      label: title(g),
      icon: g.icon,
      children: g.items.map((entry) => ({ id: `${g.id}/${entry.id}`, label: entry.names[0] })),
    })),
    { id: 'icons', label: L('Icons', 'Simgeler'), icon: 'star-filled' },
    { type: 'separator' },
    { id: 'panel', label: L('Sample panel', 'Örnek panel'), icon: 'wordpress' },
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
      { id: 'icons', label: L('Icons', 'Simgeler'), icon: 'star-filled', onSelect: () => go('icons') },
      { id: 'panel', label: L('Sample panel', 'Örnek panel'), icon: 'wordpress', onSelect: () => go('panel') },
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
        </AdminBar>
      }
      menu={<AdminMenu items={menu} current={group && item ? `${group.id}/${item}` : groupId} onNavigate={(id) => go(id === 'start' ? '' : id)} />}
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
