import { useState } from 'react';
import {
  AdminBar,
  AdminBarItem,
  AdminMenu,
  Button,
  Card,
  CardGrid,
  Checkbox,
  DropdownMenu,
  LoginScreen,
  PageHeader,
  PostBox,
  ScreenMeta,
  useToast,
  WelcomePanel,
} from '../../src/index.js';
import { useL } from '../i18n.js';

export function AdminBarExample() {
  const L = useL();
  return (
    <AdminBar
      style={{ position: 'static' }}
      end={
        <DropdownMenu
          placement="bottom-end"
          trigger={<AdminBarItem avatar={{ name: 'Deniz Aksoy' }}>{L('Howdy, Deniz', 'Merhaba, Deniz')}</AdminBarItem>}
          items={[{ label: L('Edit Profile', 'Profili düzenle') }, { label: L('Log Out', 'Çıkış yap') }]}
        />
      }
    >
      <AdminBarItem icon="admin-home">Rota Defteri</AdminBarItem>
      <AdminBarItem icon="update" count={3} aria-label={L('3 updates', '3 güncelleme')} />
      <AdminBarItem icon="plus">{L('New', 'Yeni')}</AdminBarItem>
    </AdminBar>
  );
}

export function AdminMenuExample() {
  const L = useL();
  const [current, setCurrent] = useState('posts');
  return (
    <AdminMenu
      style={{ position: 'static', height: 'auto' }}
      collapsible={false}
      current={current}
      onNavigate={setCurrent}
      items={[
        { id: 'home', label: L('Dashboard', 'Başlangıç'), icon: 'dashboard' },
        { type: 'separator' },
        {
          id: 'posts',
          label: L('Posts', 'Yazılar'),
          icon: 'admin-post',
          children: [
            { id: 'posts', label: L('All Posts', 'Tüm yazılar') },
            { id: 'new', label: L('Add New', 'Yeni ekle') },
          ],
        },
        { id: 'comments', label: L('Comments', 'Yorumlar'), icon: 'admin-comments', count: 4 },
        {
          id: 'plugins',
          label: L('Plugins', 'Eklentiler'),
          icon: 'admin-plugins',
          children: [
            { id: 'plugins', label: L('Installed', 'Yüklü olanlar') },
            { id: 'plugins-new', label: L('Add New', 'Yeni ekle'), count: 1 },
          ],
        },
      ]}
    />
  );
}

export function AdminShellExample() {
  const L = useL();
  return (
    <Card>
      <p>
        {L(
          'You are looking at it: this page and the sample panel are both built with AdminShell. Collapse the menu or narrow the window to see it react.',
          'Şu anda ona bakıyorsunuz: bu sayfa da örnek panel de AdminShell ile kuruldu. Menüyü daraltın veya pencereyi küçültün.',
        )}
      </p>
    </Card>
  );
}

export function PageHeaderExample() {
  const L = useL();
  return (
    <>
      <ScreenMeta
        tabs={[
          { label: L('Screen Options', 'Ekran tercihleri'), content: <Checkbox label={L('Excerpt', 'Özet')} defaultChecked /> },
          { label: L('Help', 'Yardım'), content: L('Drag files anywhere to upload.', 'Yüklemek için dosyaları sürükleyin.') },
        ]}
      />
      <PageHeader title={L('Posts', 'Yazılar')} actions={<Button>{L('Add New Post', 'Yeni yazı ekle')}</Button>} />
    </>
  );
}

export function PostBoxExample() {
  const L = useL();
  return (
    <div className="demo-narrow">
      <PostBox
        title={L('Publish', 'Yayımla')}
        footer={
          <>
            <Button variant="link-danger">{L('Move to Trash', 'Çöpe taşı')}</Button>
            <Button variant="primary" size="large">
              {L('Publish', 'Yayımla')}
            </Button>
          </>
        }
      >
        {L('Any content fits here.', 'Buraya istediğiniz içerik girer.')}
      </PostBox>
      <PostBox title={L('Discussion', 'Tartışma')} defaultOpen={false}>
        <Checkbox label={L('Allow comments', 'Yorumlara izin ver')} defaultChecked />
      </PostBox>
    </div>
  );
}

export function CardExample() {
  const L = useL();
  return (
    <CardGrid min={220}>
      <Card title={L('Categories and Tags Converter', 'Kategori ve etiket dönüştürücü')}>
        <p>{L('Turn categories into tags, or the other way round.', 'Kategorileri etiketlere veya etiketleri kategorilere dönüştürün.')}</p>
      </Card>
      <Card title={L('Export', 'Dışa aktar')}>
        <p>{L('Download your posts as one file.', 'Yazılarınızı tek dosya olarak indirin.')}</p>
      </Card>
    </CardGrid>
  );
}

export function WelcomePanelExample() {
  const L = useL();
  const [shown, setShown] = useState(true);
  if (!shown) return <Button onClick={() => setShown(true)}>{L('Show again', 'Yeniden göster')}</Button>;
  return (
    <WelcomePanel
      title={L('Welcome to Rota Defteri', 'Rota Defteri’ne hoş geldiniz')}
      text={L('A few links to get you started.', 'Başlamanıza yardımcı olacak birkaç bağlantı.')}
      dismissLabel={L('Dismiss', 'Kapat')}
      onDismiss={() => setShown(false)}
    >
      <div>
        <h3>{L('Write your first post', 'İlk yazınızı yazın')}</h3>
        <p>{L('The classic editor is ready.', 'Klasik editör hazır.')}</p>
        <Button variant="primary">{L('Add New Post', 'Yeni yazı ekle')}</Button>
      </div>
      <div>
        <h3>{L('Pick your colors', 'Renklerinizi seçin')}</h3>
        <p>{L('Nine admin color schemes.', 'Dokuz yönetim renk düzeni.')}</p>
        <Button variant="link">{L('Edit profile', 'Profili düzenle')}</Button>
      </div>
    </WelcomePanel>
  );
}

// Shown as the code of the AdminShell example; the live version is the page around it.
export const shellCode = `<AdminShell
  bar={
    <AdminBar end={<AdminBarItem avatar={{ name: 'Deniz Aksoy' }}>Deniz</AdminBarItem>}>
      <AdminBarItem icon="admin-home">Rota Defteri</AdminBarItem>
    </AdminBar>
  }
  menu={
    <AdminMenu
      current={page}
      onNavigate={setPage}
      items={[
        { id: 'home', label: 'Dashboard', icon: 'dashboard' },
        { id: 'posts', label: 'Posts', icon: 'admin-post', children: [{ id: 'new', label: 'Add New' }] },
      ]}
    />
  }
  footer="Rota Defteri"
>
  <EditorLayout sidebar={<PostBox title="Publish">…</PostBox>}>
    <TitleInput />
    <ClassicEditor />
  </EditorLayout>
</AdminShell>`;

export function LoginScreenExample() {
  const L = useL();
  const toast = useToast();
  return (
    <LoginScreen
      style={{ minHeight: 0 }}
      siteName="Rota Defteri"
      siteUrl="#/layout"
      onLogin={async ({ username, password }) => {
        // Ask your server here.
        await new Promise((resolve) => setTimeout(resolve, 600));
        if (password !== 'demo') return L('Wrong password. Here it is “demo”.', 'Parola yanlış. Burada “demo”.');
        toast(L(`Welcome, ${username}.`, `Hoş geldiniz, ${username}.`), { type: 'success' });
      }}
      onForgotPassword={async () => {
        await new Promise((resolve) => setTimeout(resolve, 600));
      }}
    />
  );
}
