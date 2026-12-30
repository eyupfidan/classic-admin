import { useState } from 'react';
import {
  Button,
  Checkbox,
  Drawer,
  EmptyState,
  Field,
  Modal,
  Notice,
  Popover,
  TextInput,
  Tooltip,
  Tour,
  useConfirm,
  useToast,
} from '../../src/index.js';
import { useL } from '../i18n.js';

export function NoticeExample() {
  const L = useL();
  return (
    <div>
      <Notice type="success" dismissible>
        {L('Post published.', 'Yazı yayımlandı.')} <a href="#/feedback" className="cl-link">{L('View post', 'Yazıyı görüntüle')}</a>
      </Notice>
      <Notice
        type="warning"
        title={L('A new version is available', 'Yeni sürüm hazır')}
        actions={<Button variant="primary">{L('Update Now', 'Şimdi güncelle')}</Button>}
      >
        {L('Back up your site before updating.', 'Güncellemeden önce sitenizi yedekleyin.')}
      </Notice>
      <Notice type="error">{L('The file could not be uploaded. Choose one under 750 KB.', 'Dosya yüklenemedi. 750 KB’den küçük bir dosya seçin.')}</Notice>
      <Notice alt>{L('Comments are closed on old posts.', 'Eski yazılarda yorumlar kapalıdır.')}</Notice>
    </div>
  );
}

export function ToastExample() {
  const L = useL();
  const toast = useToast();
  return (
    <div className="demo-row">
      <Button onClick={() => toast(L('Draft saved.', 'Taslak kaydedildi.'), { type: 'success' })}>{L('Save', 'Kaydet')}</Button>
      <Button
        onClick={() =>
          toast(L('Post moved to Trash.', 'Yazı çöpe taşındı.'), {
            action: { label: L('Undo', 'Geri al'), onClick: () => toast(L('Post restored.', 'Yazı geri yüklendi.')) },
          })
        }
      >
        {L('Trash with undo', 'Geri alınabilir silme')}
      </Button>
    </div>
  );
}

export function ModalExample() {
  const L = useL();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>{L('Open dialog', 'Pencereyi aç')}</Button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        size="small"
        title={L('Quick Edit', 'Hızlı düzenle')}
        footer={
          <Button variant="primary" onClick={() => setOpen(false)}>
            {L('Update', 'Güncelle')}
          </Button>
        }
      >
        <Field label={L('Title', 'Başlık')}>
          <TextInput width="full" defaultValue={L('Sunrise in Cappadocia', 'Kapadokya’da gün doğumu')} data-autofocus />
        </Field>
      </Modal>
    </>
  );
}

export function ConfirmExample() {
  const L = useL();
  const confirm = useConfirm();
  const toast = useToast();
  const remove = async () => {
    const yes = await confirm({
      title: L('Delete permanently?', 'Kalıcı olarak silinsin mi?'),
      text: L('This entry cannot be restored.', 'Bu kayıt geri yüklenemez.'),
      confirmLabel: L('Delete', 'Sil'),
      danger: true,
    });
    if (yes) toast(L('Deleted.', 'Silindi.'));
  };
  return (
    <Button variant="danger" onClick={remove}>
      {L('Delete', 'Sil')}
    </Button>
  );
}

export function DrawerExample() {
  const L = useL();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button icon="admin-settings" onClick={() => setOpen(true)}>
        {L('Filters', 'Süzgeçler')}
      </Button>
      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        title={L('Filters', 'Süzgeçler')}
        footer={
          <Button variant="primary" onClick={() => setOpen(false)}>
            {L('Apply', 'Uygula')}
          </Button>
        }
      >
        <div className="demo-stack">
          <Checkbox label={L('Only posts with images', 'Yalnızca görselli yazılar')} />
          <Checkbox label={L('Only my posts', 'Yalnızca benim yazılarım')} />
        </div>
      </Drawer>
    </>
  );
}

export function PopoverExample() {
  const L = useL();
  return (
    <div className="demo-row">
      <Popover label={L('Share', 'Paylaş')} trigger={<Button icon="share">{L('Share', 'Paylaş')}</Button>}>
        {(close) => (
          <div className="demo-stack">
            <Field label={L('Link', 'Bağlantı')}>
              <TextInput readOnly value="https://rotadefteri.example/kapadokya/" />
            </Field>
            <Button onClick={() => close()}>{L('Done', 'Bitti')}</Button>
          </div>
        )}
      </Popover>
      <Tooltip text={L('Only saves in this browser', 'Yalnızca bu tarayıcıya kaydeder')}>
        <Button>{L('Hover or focus me', 'Üzerime gelin')}</Button>
      </Tooltip>
    </div>
  );
}

export function EmptyStateExample() {
  const L = useL();
  return (
    <EmptyState title={L('No posts yet', 'Henüz yazı yok')} action={<Button variant="primary">{L('Add New Post', 'Yeni yazı ekle')}</Button>}>
      {L('Your posts will be listed here.', 'Yazılarınız burada listelenecek.')}
    </EmptyState>
  );
}

export function TourExample() {
  const L = useL();
  const [open, setOpen] = useState(false);
  return (
    <div className="demo-row">
      <Button onClick={() => setOpen(true)}>{L('Show me around', 'Beni gezdir')}</Button>
      <Button id="tour-media" icon="admin-media">
        {L('Add Media', 'Ortam ekle')}
      </Button>
      <Button id="tour-publish" variant="primary">
        {L('Publish', 'Yayımla')}
      </Button>
      <Tour
        open={open}
        onClose={() => setOpen(false)}
        steps={[
          { target: '#tour-media', title: L('Pictures', 'Görseller'), content: L('Upload pictures or choose from the library.', 'Görsel yükleyin veya kütüphaneden seçin.') },
          { target: '#tour-publish', title: L('Going live', 'Yayına almak'), content: L('Readers see the post after you publish it.', 'Okurlar yazıyı yayımladıktan sonra görür.') },
        ]}
      />
    </div>
  );
}
