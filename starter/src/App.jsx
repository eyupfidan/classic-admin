import { useEffect, useState } from 'react';
import { AdminBar, AdminBarItem, AdminMenu, AdminShell, Button, EmptyState, LoginScreen, Spinner } from 'classic-admin';
import * as api from './api.js';
import { go, useRoute } from './router.js';
import { Dashboard } from './screens/Dashboard.jsx';
import { EditPost } from './screens/EditPost.jsx';
import { Media } from './screens/Media.jsx';
import { Posts } from './screens/Posts.jsx';
import { Settings } from './screens/Settings.jsx';

const menu = [
  { id: 'home', label: 'Dashboard', icon: 'dashboard' },
  { type: 'separator' },
  {
    id: 'posts',
    label: 'Posts',
    icon: 'admin-post',
    children: [
      { id: 'posts', label: 'All Posts' },
      { id: 'posts/new', label: 'Add New Post' },
    ],
  },
  { id: 'media', label: 'Media', icon: 'admin-media' },
  { type: 'separator' },
  { id: 'settings', label: 'Settings', icon: 'admin-settings' },
];

export function App() {
  const [page = 'home', id] = useRoute();
  const [user, setUser] = useState(undefined);
  const [settings, setSettings] = useState(null);
  const [failed, setFailed] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    Promise.all([api.getUser(), api.getSettings()]).then(
      ([currentUser, currentSettings]) => {
        setSettings(currentSettings);
        setUser(currentUser);
      },
      () => setFailed(true),
    );
  }, []);
  useEffect(() => {
    if (settings) document.title = settings.title;
  }, [settings]);

  if (failed) {
    return (
      <EmptyState icon="warning" title="Could not load the panel" action={<Button onClick={() => window.location.reload()}>Try again</Button>} />
    );
  }
  if (!settings) return <Spinner />;
  if (!user) {
    return (
      <LoginScreen
        siteName={settings.title}
        message={message}
        onLogin={async (data) => {
          const result = await api.login(data);
          if (result.error) return result.error;
          setUser(result.user);
        }}
      />
    );
  }

  const screens = {
    home: () => <Dashboard />,
    posts: () => (id ? <EditPost key={id} id={id === 'new' ? null : Number(id)} /> : <Posts />),
    media: () => <Media />,
    settings: () => <Settings settings={settings} onSave={setSettings} />,
  };
  const screen = screens[page] ?? (() => <EmptyState title="Page not found" action={<Button onClick={() => go('home')}>Dashboard</Button>} />);

  return (
    <AdminShell
      bar={
        <AdminBar
          end={
            <>
              <AdminBarItem compact avatar={{ name: user.name }} aria-label={user.name} onClick={() => go('settings')}>
                Howdy, {user.name}
              </AdminBarItem>
              <AdminBarItem
                compact
                icon="exit"
                aria-label="Log Out"
                onClick={async () => {
                  await api.logout();
                  setMessage('You are now logged out.');
                  setUser(null);
                }}
              >
                Log Out
              </AdminBarItem>
            </>
          }
        >
          <AdminBarItem icon="admin-home" onClick={() => go('home')}>
            {settings.title}
          </AdminBarItem>
          <AdminBarItem compact icon="plus" aria-label="New post" onClick={() => go('posts/new')}>
            New
          </AdminBarItem>
        </AdminBar>
      }
      menu={<AdminMenu items={menu} current={page === 'posts' && id === 'new' ? 'posts/new' : page} onNavigate={go} />}
    >
      {screen()}
    </AdminShell>
  );
}
