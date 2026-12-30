import { useState } from 'react';
import {
  Button,
  Checkbox,
  CheckboxGroup,
  CodeEditor,
  ColorPicker,
  Customizer,
  Field,
  BoxBoard,
  Notice,
  PageHeader,
  RadioGroup,
  ScreenMeta,
  Select,
  SiteHealth,
  TextInput,
  Textarea,
  useToast,
  WidgetAreas,
} from '../../src/index.js';
import { useL } from '../i18n.js';

export function BoxBoardExample() {
  const L = useL();
  const [layout, setLayout] = useState({ columns: [['glance', 'draft'], ['activity']], hidden: [] });
  const boxes = [
    { id: 'glance', title: L('At a Glance', 'Bir bakışta'), content: L('3 posts, 1 page, 4 comments', '3 yazı, 1 sayfa, 4 yorum') },
    { id: 'draft', title: L('Quick Draft', 'Hızlı taslak'), content: <TextInput width="full" aria-label={L('Title', 'Başlık')} placeholder={L('Title', 'Başlık')} /> },
    { id: 'activity', title: L('Activity', 'Etkinlik'), content: L('Nothing planned for this week.', 'Bu hafta için planlanan bir şey yok.') },
  ];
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
                onChange={(shown) => setLayout({ ...layout, hidden: boxes.map((box) => box.id).filter((id) => !shown.includes(id)) })}
              />
            ),
          },
        ]}
      />
      <PageHeader title={L('Dashboard', 'Başlangıç')} />
      <BoxBoard boxes={boxes} layout={layout} onChange={setLayout} />
    </>
  );
}

export function WidgetAreasExample() {
  const L = useL();
  return (
    <WidgetAreas
      available={[
        { type: 'search', title: L('Search', 'Arama'), icon: 'search', description: L('A search form for your site.', 'Siteniz için arama formu.') },
        { type: 'recent', title: L('Recent Posts', 'Son yazılar'), icon: 'admin-post', description: L('Your newest posts.', 'En yeni yazılarınız.') },
        { type: 'text', title: L('Text', 'Metin'), icon: 'text', description: L('Any text or HTML.', 'Herhangi bir metin veya HTML.') },
      ]}
      areas={[
        { id: 'sidebar', title: L('Sidebar', 'Kenar çubuğu'), description: L('Next to posts.', 'Yazıların yanında.') },
        { id: 'footer', title: L('Footer', 'Alt bilgi') },
      ]}
      defaultValue={{ sidebar: [{ id: 'w1', type: 'search' }, { id: 'w2', type: 'recent', title: L('New on the road', 'Yoldan yeni') }] }}
      renderSettings={(widget, update) => (
        <>
          <Field label={L('Title', 'Başlık')}>
            <TextInput width="full" value={widget.title ?? ''} onChange={(title) => update({ title })} />
          </Field>
          {widget.type === 'text' && (
            <Field label={L('Content', 'İçerik')}>
              <Textarea value={widget.text ?? ''} onChange={(text) => update({ text })} />
            </Field>
          )}
        </>
      )}
    />
  );
}

export function CustomizerExample() {
  const L = useL();
  const toast = useToast();
  const saved = { title: 'Rota Defteri', color: '#2271b1', layout: 'left', tagline: true };
  const [site, setSite] = useState(saved);
  const [changed, setChanged] = useState(false);
  const [open, setOpen] = useState(false);
  const edit = (patch) => {
    setSite({ ...site, ...patch });
    setChanged(true);
  };
  const sections = [
    {
      id: 'identity',
      title: L('Site Identity', 'Site kimliği'),
      content: (
        <>
          <Field label={L('Site Title', 'Site başlığı')}>
            <TextInput width="full" value={site.title} onChange={(title) => edit({ title })} />
          </Field>
          <Checkbox label={L('Show the tagline', 'Sloganı göster')} checked={site.tagline} onChange={(tagline) => edit({ tagline })} />
        </>
      ),
    },
    {
      id: 'colors',
      title: L('Colors', 'Renkler'),
      content: (
        <Field label={L('Header color', 'Üst bölüm rengi')} group>
          <ColorPicker value={site.color} onChange={(color) => edit({ color: color ?? saved.color })} />
        </Field>
      ),
    },
    {
      id: 'layout',
      title: L('Layout', 'Yerleşim'),
      description: L('Position of the site title.', 'Site başlığının yeri.'),
      content: (
        <RadioGroup
          label={L('Layout', 'Yerleşim')}
          value={site.layout}
          onChange={(layout) => edit({ layout })}
          options={[
            { value: 'left', label: L('Left', 'Sol') },
            { value: 'center', label: L('Center', 'Orta') },
          ]}
        />
      ),
    },
  ];
  return (
    <>
      <Button onClick={() => setOpen(true)}>{L('Customize', 'Özelleştir')}</Button>
      {open && (
        <Customizer
          title={site.title}
          sections={sections}
          changed={changed}
          onClose={() => setOpen(false)}
          onPublish={() => {
            setChanged(false);
            toast(L('Published.', 'Yayımlandı.'), { type: 'success' });
          }}
          preview={
            <div style={{ textAlign: site.layout }}>
              <header style={{ padding: 32, background: site.color, color: '#fff' }}>
                <strong style={{ fontSize: 28 }}>{site.title}</strong>
                {site.tagline && <p>{L('Notes from the road', 'Yolda tutulan notlar')}</p>}
              </header>
              <p style={{ padding: 32 }}>{L('In Göreme the day starts with a hum from far away.', 'Göreme’de gün, uzaktan gelen bir uğultuyla başlıyor.')}</p>
            </div>
          }
        />
      )}
    </>
  );
}

export function SiteHealthExample() {
  const L = useL();
  return (
    <SiteHealth
      checks={[
        {
          id: 'https',
          state: 'critical',
          title: L('Your site does not use HTTPS', 'Siteniz HTTPS kullanmıyor'),
          badge: L('Security', 'Güvenlik'),
          description: L('Visitors see a warning, and passwords are sent in plain text.', 'Ziyaretçiler uyarı görür, parolalar açık metin olarak gider.'),
          actions: <Button>{L('Set up HTTPS', 'HTTPS’yi kur')}</Button>,
        },
        {
          id: 'images',
          state: 'recommended',
          title: L('12 images are very large', '12 görsel çok büyük'),
          badge: L('Performance', 'Performans'),
          description: L('Smaller images make pages load faster.', 'Küçük görseller sayfaları hızlandırır.'),
        },
        {
          id: 'backup',
          state: 'good',
          title: L('Backups run every night', 'Her gece yedek alınıyor'),
          badge: L('Security', 'Güvenlik'),
          description: L('The last one finished without errors.', 'Sonuncusu hatasız tamamlandı.'),
        },
        {
          id: 'updates',
          state: 'good',
          title: L('Everything is up to date', 'Her şey güncel'),
          badge: L('Security', 'Güvenlik'),
          description: L('No updates are waiting.', 'Bekleyen güncelleme yok.'),
        },
      ]}
    />
  );
}

export function CodeEditorExample() {
  const L = useL();
  const files = {
    'style.css': { language: 'css', code: '/* Header */\n.site-header {\n  padding: 32px;\n  background: #2271b1;\n  color: #fff;\n}\n\n@media (max-width: 600px) {\n  .site-header { padding: 16px; }\n}\n' },
    'single.php': { language: 'php', code: '<?php get_header(); ?>\n<article class="post">\n  <h1><?php echo esc_html( $title ); ?></h1>\n  <!-- content -->\n  <?php the_content(); // cleaned ?>\n</article>\n<?php get_footer(); ?>\n' },
    'menu.js': { language: 'js', code: "const menu = document.querySelector('.menu');\n\n// Opens on small screens\nmenu.addEventListener('click', () => {\n  menu.classList.toggle('is-open');\n});\n" },
  };
  const [name, setName] = useState('style.css');
  const [texts, setTexts] = useState({});
  return (
    <>
      <Notice type="warning" style={{ marginBottom: 12 }}>{L('Changes here affect your site right away.', 'Buradaki değişiklikler sitenizi hemen etkiler.')}</Notice>
      <Field label={L('File', 'Dosya')}>
        <Select value={name} onChange={setName} options={Object.keys(files)} />
      </Field>
      <Field label={L('Content', 'İçerik')}>
        <CodeEditor key={name} language={files[name].language} height={240} value={texts[name] ?? files[name].code} onChange={(code) => setTexts({ ...texts, [name]: code })} />
      </Field>
    </>
  );
}
