import { useEffect, useState } from 'react';
import {
  Avatar,
  Badge,
  Button,
  ButtonGroup,
  CountBubble,
  Icon,
  Kbd,
  ProgressBar,
  Skeleton,
  Spinner,
  SplitButton,
  useToast,
} from '../../src/index.js';
import { useL } from '../i18n.js';

export function ButtonExample() {
  const L = useL();
  return (
    <div className="demo-stack">
      <div className="demo-row">
        <Button variant="primary">{L('Publish', 'Yayımla')}</Button>
        <Button>{L('Save Draft', 'Taslağı kaydet')}</Button>
        <Button variant="danger">{L('Delete permanently', 'Kalıcı olarak sil')}</Button>
        <Button variant="link">{L('Edit', 'Düzenle')}</Button>
        <Button variant="link-danger">{L('Move to Trash', 'Çöpe taşı')}</Button>
      </div>
      <div className="demo-row">
        <Button size="small">{L('Small', 'Küçük')}</Button>
        <Button>{L('Normal', 'Normal')}</Button>
        <Button size="large">{L('Large', 'Büyük')}</Button>
        <Button size="hero" variant="primary">
          {L('Hero', 'Dev')}
        </Button>
      </div>
      <div className="demo-row">
        <Button icon="admin-media">{L('Add Media', 'Ortam ekle')}</Button>
        <Button icon="admin-generic" aria-label={L('Settings', 'Ayarlar')} />
        <Button busy>{L('Saving', 'Kaydediliyor')}</Button>
        <Button disabled>{L('Disabled', 'Kapalı')}</Button>
      </div>
    </div>
  );
}

export function ButtonGroupExample() {
  const L = useL();
  const [view, setView] = useState('list');
  return (
    <ButtonGroup label={L('View', 'Görünüm')}>
      <Button icon="list-view" pressed={view === 'list'} onClick={() => setView('list')}>
        {L('List', 'Liste')}
      </Button>
      <Button icon="grid-view" pressed={view === 'grid'} onClick={() => setView('grid')}>
        {L('Grid', 'Izgara')}
      </Button>
      <Button icon="calendar-alt" pressed={view === 'calendar'} onClick={() => setView('calendar')}>
        {L('Calendar', 'Takvim')}
      </Button>
    </ButtonGroup>
  );
}

export function SplitButtonExample() {
  const L = useL();
  const toast = useToast();
  return (
    <SplitButton
      variant="primary"
      onClick={() => toast(L('Published.', 'Yayımlandı.'))}
      actions={[
        { label: L('Schedule', 'Zamanla'), icon: 'calendar', onSelect: () => toast(L('Scheduled.', 'Zamanlandı.')) },
        { label: L('Submit for review', 'İncelemeye gönder'), icon: 'visibility', onSelect: () => toast(L('Submitted.', 'Gönderildi.')) },
      ]}
    >
      {L('Publish', 'Yayımla')}
    </SplitButton>
  );
}

export function IconExample() {
  const L = useL();
  return (
    <div className="demo-row">
      <Icon name="admin-post" />
      <Icon name="admin-media" size={32} />
      <Icon name="heart" size={32} style={{ color: '#d63638' }} label={L('Favorite', 'Favori')} />
    </div>
  );
}

export function BadgeExample() {
  const L = useL();
  return (
    <div className="demo-row">
      <Badge>{L('Draft', 'Taslak')}</Badge>
      <Badge type="info">{L('Scheduled', 'Zamanlandı')}</Badge>
      <Badge type="success">{L('Published', 'Yayımlandı')}</Badge>
      <Badge type="warning">{L('Pending Review', 'İnceleme bekliyor')}</Badge>
      <Badge type="error">{L('Failed', 'Başarısız')}</Badge>
      <span>
        {L('Updates', 'Güncellemeler')} <CountBubble count={7} />
      </span>
    </div>
  );
}

export function AvatarExample() {
  return (
    <div className="demo-row">
      <Avatar name="Deniz Aksoy" size={20} />
      <Avatar name="Deniz Aksoy" />
      <Avatar name="Deniz Aksoy" size={64} />
      <Avatar name="Göreme" src="images/goreme.jpg" size={64} />
    </div>
  );
}

export function KbdExample() {
  const L = useL();
  return (
    <p>
      <Kbd>Ctrl</Kbd> + <Kbd>S</Kbd> {L('saves the post.', 'yazıyı kaydeder.')}
    </p>
  );
}

export function LoadingExample() {
  const L = useL();
  const [value, setValue] = useState(35);
  useEffect(() => {
    const timer = setInterval(() => setValue((v) => (v >= 100 ? 0 : v + 5)), 700);
    return () => clearInterval(timer);
  }, []);
  return (
    <div className="cl-card-grid" style={{ '--cl-min': '220px' }}>
      <Spinner />
      <ProgressBar label={L('Uploading photos', 'Fotoğraflar yükleniyor')} value={value} />
      <ProgressBar label={L('Checking for updates', 'Güncellemeler denetleniyor')} />
      <Skeleton media lines={3} />
    </div>
  );
}
