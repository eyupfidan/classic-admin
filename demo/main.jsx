import { useCallback, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ClassicProvider, useConfirm } from '../src/index.js';
import './demo.css';
import { LangContext, useL } from './i18n.js';
import { Panel } from './panel/Panel.jsx';
import { Showcase } from './Showcase.jsx';

function useStored(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      return localStorage.getItem(key) ?? initial;
    } catch {
      return initial;
    }
  });
  const save = useCallback(
    (next) => {
      setValue(next);
      try {
        localStorage.setItem(key, next);
      } catch {
        // Storage can be blocked for local files; the choice then lasts until reload.
      }
    },
    [key],
  );
  return [value, save];
}

const read = () => window.location.hash.replace(/^#\/?/, '');

/** Hash routing that asks before leaving a page with unsaved changes. */
function Router(props) {
  const L = useL();
  const confirm = useConfirm();
  const [route, setRoute] = useState(read);
  const dirty = useRef(false);

  useEffect(() => {
    let shown = route;
    const onHash = async () => {
      const next = read();
      if (next === shown) return;
      if (dirty.current) {
        window.history.replaceState(null, '', `#/${shown}`);
        const leave = await confirm({
          title: L('Discard changes?', 'Değişiklikler silinsin mi?'),
          text: L('This entry has unsaved changes.', 'Bu kayıtta kaydedilmemiş değişiklikler var.'),
          confirmLabel: L('Discard', 'Sil'),
          danger: true,
        });
        if (!leave) return;
        dirty.current = false;
        window.history.pushState(null, '', `#/${next}`);
      }
      shown = next;
      setRoute(next);
      window.scrollTo(0, 0);
    };
    const onUnload = (e) => dirty.current && e.preventDefault();
    window.addEventListener('hashchange', onHash);
    window.addEventListener('beforeunload', onUnload);
    return () => {
      window.removeEventListener('hashchange', onHash);
      window.removeEventListener('beforeunload', onUnload);
    };
  }, [route, confirm, L]);

  const go = useCallback((to) => {
    window.location.hash = `/${to}`;
  }, []);
  const [area, ...rest] = route.split('/');
  return area === 'panel' ? (
    <Panel key={props.lang} path={rest} go={(to) => go(`panel/${to}`)} exit={() => go('')} dirty={dirty} {...props} />
  ) : (
    <Showcase group={area || 'start'} item={rest[0]} go={go} {...props} />
  );
}

function App() {
  const [lang, setLang] = useStored('classic-admin:lang', 'en');
  const [scheme, setScheme] = useStored('classic-admin:scheme', 'default');
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  return (
    <LangContext value={lang}>
      <ClassicProvider locale={lang} scheme={scheme}>
        <Router lang={lang} setLang={setLang} scheme={scheme} setScheme={setScheme} />
      </ClassicProvider>
    </LangContext>
  );
}

createRoot(document.getElementById('root')).render(<App />);
