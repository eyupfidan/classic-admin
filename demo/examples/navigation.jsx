import { useState } from 'react';
import {
  Accordion,
  Breadcrumbs,
  Button,
  CommandPalette,
  DropdownMenu,
  FilterLinks,
  Kbd,
  Pagination,
  Stepper,
  Tabs,
  useToast,
} from '../../src/index.js';
import { useL } from '../i18n.js';

export function TabsExample() {
  const L = useL();
  return (
    <div className="demo-stack" style={{ justifyItems: 'stretch' }}>
      <Tabs
        label={L('Settings', 'Ayarlar')}
        tabs={[
          { id: 'general', label: L('General', 'Genel'), content: L('General settings', 'Genel ayarlar') },
          { id: 'reading', label: L('Reading', 'Okuma'), content: L('Reading settings', 'Okuma ayarları') },
          { id: 'updates', label: L('Updates', 'Güncellemeler'), count: 2, content: L('Two updates are waiting.', 'İki güncelleme bekliyor.') },
        ]}
      />
      <Tabs
        variant="box"
        label={L('Categories', 'Kategoriler')}
        tabs={[
          { id: 'all', label: L('All Categories', 'Tüm kategoriler'), content: L('Travel, Photography, Food', 'Gezi, Fotoğraf, Yemek') },
          { id: 'used', label: L('Most Used', 'En çok kullanılan'), content: L('Travel', 'Gezi') },
        ]}
      />
    </div>
  );
}

export function FilterLinksExample() {
  const L = useL();
  return (
    <FilterLinks
      items={[
        { id: 'all', label: L('All', 'Tümü'), count: 24 },
        { id: 'published', label: L('Published', 'Yayımlanmış'), count: 18 },
        { id: 'draft', label: L('Drafts', 'Taslak'), count: 6 },
      ]}
    />
  );
}

export function PaginationExample() {
  const [page, setPage] = useState(3);
  return <Pagination page={page} pages={12} total={236} onChange={setPage} />;
}

export function BreadcrumbsExample() {
  const L = useL();
  return (
    <Breadcrumbs
      items={[
        { label: L('Dashboard', 'Başlangıç'), href: '#/navigation' },
        { label: L('Posts', 'Yazılar'), href: '#/navigation' },
        { label: L('Edit Post', 'Yazıyı düzenle') },
      ]}
    />
  );
}

export function StepperExample() {
  const L = useL();
  const [step, setStep] = useState(1);
  return (
    <div className="demo-stack" style={{ justifyItems: 'stretch' }}>
      <Stepper
        current={step}
        onChange={setStep}
        steps={[
          { label: L('Language', 'Dil'), text: L('Pick a language', 'Bir dil seçin') },
          { label: L('Database', 'Veritabanı'), text: L('Connection details', 'Bağlantı bilgileri') },
          { label: L('Site', 'Site'), text: L('Title and user', 'Başlık ve kullanıcı') },
        ]}
      />
      <div>
        <Button variant="primary" disabled={step > 2} onClick={() => setStep(step + 1)}>
          {L('Continue', 'Devam')}
        </Button>
      </div>
    </div>
  );
}

export function AccordionExample() {
  const L = useL();
  return (
    <Accordion
      className="demo-narrow"
      defaultValue={['pages']}
      items={[
        { id: 'pages', title: L('Pages', 'Sayfalar'), content: L('About, Contact', 'Hakkımızda, İletişim') },
        { id: 'posts', title: L('Posts', 'Yazılar'), content: L('Sunrise in Cappadocia', 'Kapadokya’da gün doğumu') },
        { id: 'links', title: L('Custom Links', 'Özel bağlantılar'), content: 'https://example.com' },
      ]}
    />
  );
}

export function DropdownMenuExample() {
  const L = useL();
  const [compact, setCompact] = useState(true);
  const toast = useToast();
  return (
    <DropdownMenu
      trigger={<Button icon="ellipsis" aria-label={L('More actions', 'Diğer işlemler')} />}
      items={[
        { label: L('Edit', 'Düzenle'), icon: 'edit', shortcut: 'E', onSelect: () => toast(L('Edit', 'Düzenle')) },
        { label: L('Duplicate', 'Çoğalt'), icon: 'admin-page', onSelect: () => toast(L('Duplicated.', 'Çoğaltıldı.')) },
        { label: L('Compact view', 'Sık görünüm'), checked: compact, onSelect: () => setCompact(!compact) },
        { type: 'separator' },
        { label: L('Move to Trash', 'Çöpe taşı'), icon: 'trash', danger: true, onSelect: () => toast(L('Moved to Trash.', 'Çöpe taşındı.')) },
      ]}
    />
  );
}

export function CommandPaletteExample() {
  const L = useL();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const run = (command) => toast(command.label);
  return (
    <div className="demo-row">
      <Button onClick={() => setOpen(true)}>{L('Open palette', 'Paleti aç')}</Button> {L('or', 'veya')} <Kbd>Ctrl</Kbd> + <Kbd>K</Kbd>
      <CommandPalette
        open={open}
        onOpenChange={setOpen}
        commands={[
          { id: 'new', group: L('Posts', 'Yazılar'), label: L('Add new post', 'Yeni yazı ekle'), icon: 'plus', onSelect: run },
          { id: 'drafts', group: L('Posts', 'Yazılar'), label: L('View drafts', 'Taslakları göster'), icon: 'edit', onSelect: run },
          { id: 'media', group: L('Media', 'Ortam'), label: L('Upload a file', 'Dosya yükle'), icon: 'upload', onSelect: run },
          { id: 'theme', group: L('Appearance', 'Görünüm'), label: L('Change theme', 'Temayı değiştir'), icon: 'admin-appearance', onSelect: run },
        ]}
      />
    </div>
  );
}
