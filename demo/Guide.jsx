import { Button, CodeBlock, PageHeader } from '../src/index.js';
import readmeEn from '../README.md?raw';
import readmeTr from '../README.tr.md?raw';
import { groups } from './catalog.js';
import { exampleCode } from './docs.js';
import { EditScreen, EmptyTrash, PostList, SettingsForm } from './examples/guide.jsx';
import { useL, useLang } from './i18n.js';

export const chapters = [
  { id: 'starter', en: 'Quick start', tr: 'Hızlı başlangıç' },
  { id: 'install', en: 'Add to your app', tr: 'Uygulamanıza ekleyin' },
  { id: 'first-screen', en: 'First screen', tr: 'İlk ekran' },
  { id: 'frame', en: 'Page frame and menu', tr: 'Sayfa çerçevesi ve menü' },
  { id: 'form', en: 'Settings form', tr: 'Ayar formu' },
  { id: 'list', en: 'Post list', tr: 'Yazı listesi' },
  { id: 'editor', en: 'Edit screen', tr: 'Düzenleme ekranı' },
  { id: 'messages', en: 'Messages and questions', tr: 'İletiler ve sorular' },
  { id: 'login', en: 'Login', tr: 'Giriş' },
  { id: 'api', en: 'Your own API', tr: 'Kendi API’niz' },
  { id: 'typescript', en: 'TypeScript', tr: 'TypeScript' },
  { id: 'look', en: 'Colors and languages', tr: 'Renkler ve diller' },
  { id: 'live', en: 'Before you go live', tr: 'Canlıya geçmeden' },
];

const routes = Object.fromEntries(groups.flatMap((g) => g.items.flatMap((entry) => entry.names.map((name) => [name, `#/${g.id}/${entry.id}`]))));

/** Turns `Name` into code; names of components link to their page. */
export const rich = (text) =>
  text.split('`').map((part, i) => {
    if (i % 2 === 0) return part;
    const code = <code key={i}>{part}</code>;
    const route = routes[part.replace('()', '')];
    return route ? (
      <a key={i} className="cl-link" href={route}>
        {code}
      </a>
    ) : (
      code
    );
  });

/** The complete panel is kept in the READMEs only. */
const fullPanel = (readme) => /^## .*CMS.*\n[\s\S]*?```jsx\n([\s\S]*?)\n```/m.exec(readme)[1];

function Chapter({ id, text, code, Example, children }) {
  const L = useL();
  const lang = useLang();
  const { en, tr } = chapters.find((chapter) => chapter.id === id);
  return (
    <section className="demo-item" id={id}>
      <h2>{L(en, tr)}</h2>
      <p>{rich(text)}</p>
      {Example && (
        <div className="demo-stage">
          <Example />
        </div>
      )}
      {(code || Example) && <CodeBlock code={code ?? exampleCode(Example, lang)} label={L(en, tr)} />}
      {children}
    </section>
  );
}

export function Guide({ go }) {
  const L = useL();
  const lang = useLang();
  const locale = lang === 'tr' ? ' locale="tr"' : '';
  return (
    <>
      <PageHeader title={L('How to use it', 'Nasıl kullanılır')} />
      <p className="demo-intro">
        {L(
          'From an empty React app to a working admin panel. The examples run on this page, and the code under each one can be copied.',
          'Boş bir React uygulamasından çalışan bir yönetim paneline. Örnekler bu sayfada çalışır, altlarındaki kod kopyalanabilir.',
        )}
      </p>

      <Chapter
        id="starter"
        text={L(
          'The starter is a small CMS panel with a login, posts, media and settings. It runs right away; then replace the functions in `src/api.js` with calls to your backend. Until you do, it lets anyone log in.',
          'Başlangıç projesi girişi, yazıları, ortamı ve ayarları olan küçük bir CMS panelidir. Hemen çalışır; ardından `src/api.js` içindeki işlevlerin yerine kendi sunucunuza giden çağrıları koyun. O zamana kadar herkesin girişini kabul eder.',
        )}
        code={`npx degit eyupfidan/classic-admin/starter my-admin
cd my-admin
npm install
npm run dev`}
      />

      <Chapter
        id="install"
        text={L(
          'You need an app with React 19. If you do not have one, the first command creates it; then delete the `import \'./index.css\'` line in `src/main.jsx`, because that style narrows the page.',
          'React 19 kullanan bir uygulama gerekir. Yoksa ilk komut oluşturur; ardından `src/main.jsx` içindeki `import \'./index.css\'` satırını silin, çünkü o stil sayfayı daraltır.',
        )}
        code={`npm create vite@latest my-admin -- --template react
cd my-admin
npm install classic-admin`}
      />

      <Chapter
        id="first-screen"
        text={L(
          'Import the style file once and put `ClassicProvider` around the app. It brings the styles, language, colors, messages and dialogs.',
          'Stil dosyasını bir kez içe aktarın ve uygulamayı `ClassicProvider` ile sarın. Stilleri, dili, renkleri, iletileri ve pencereleri o taşır.',
        )}
        code={`import { ClassicProvider, Button, useToast } from 'classic-admin';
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
    <ClassicProvider${locale}>
      <Save />
    </ClassicProvider>
  );
}`}
      />

      <Chapter
        id="frame"
        text={L(
          '`AdminShell` places the top bar, the dark menu and your page. `AdminMenu` only reports the clicked id, so it works with any router: keep the id in state, or pass it to your router’s navigate function.',
          '`AdminShell` üst çubuğu, koyu menüyü ve sayfanızı yerleştirir. `AdminMenu` yalnızca tıklanan kimliği bildirir, bu yüzden her yönlendiriciyle çalışır: kimliği state’te tutun veya yönlendiricinizin navigate işlevine verin.',
        )}
        code={`const [page, setPage] = useState('posts');

<AdminShell
  bar={
    <AdminBar end={<AdminBarItem avatar={{ name: 'Deniz Aksoy' }}>Deniz</AdminBarItem>}>
      <AdminBarItem icon="admin-home" href="/">${L('My Site', 'Sitem')}</AdminBarItem>
    </AdminBar>
  }
  menu={
    <AdminMenu
      current={page}
      onNavigate={setPage}
      items={[
        { id: 'home', label: '${L('Dashboard', 'Başlangıç')}', icon: 'dashboard' },
        {
          id: 'posts',
          label: '${L('Posts', 'Yazılar')}',
          icon: 'admin-post',
          children: [
            { id: 'posts', label: '${L('All Posts', 'Tüm yazılar')}' },
            { id: 'new', label: '${L('Add New Post', 'Yeni yazı ekle')}' },
          ],
        },
        { type: 'separator' },
        { id: 'settings', label: '${L('Settings', 'Ayarlar')}', icon: 'admin-settings' },
      ]}
    />
  }
>
  {page === 'posts' && <Posts />}
  {page === 'new' && <EditPost />}
  {page === 'settings' && <Settings />}
</AdminShell>`}
      />

      <Chapter
        id="form"
        Example={SettingsForm}
        text={L(
          '`Field` connects the label, help and error text to the control inside it. `onChange` gives you the value first, not the event. Save without a title to see the error.',
          '`Field` etiketi, yardımı ve hata metnini içindeki denetime bağlar. `onChange` önce olayı değil değeri verir. Hatayı görmek için başlık yazmadan kaydedin.',
        )}
      />

      <Chapter
        id="list"
        Example={PostList}
        text={L(
          'Give `ListTable` your rows and columns. Sorting, paging, checkboxes and the phone layout are built in; `FilterLinks` narrows the rows you pass.',
          '`ListTable` bileşenine satırları ve sütunları verin. Sıralama, sayfalama, onay kutuları ve telefon görünümü hazırdır; `FilterLinks` verdiğiniz satırları süzer.',
        )}
      />

      <Chapter
        id="editor"
        Example={EditScreen}
        text={L(
          '`EditorLayout` puts the boxes next to the editor, and below it on phones. `ClassicEditor` takes and returns HTML. Add `CategoryBox`, `TagInput` or `FeaturedImage` in more boxes as you need them.',
          '`EditorLayout` kutuları editörün yanına, telefonda altına koyar. `ClassicEditor` HTML alır ve HTML verir. Gerektikçe yeni kutularla `CategoryBox`, `TagInput` veya `FeaturedImage` ekleyin.',
        )}
      />

      <Chapter
        id="messages"
        Example={EmptyTrash}
        text={L(
          '`Notice` stays on the page. `useToast()` shows a short message, and `useConfirm()` asks a question and waits for the answer.',
          '`Notice` sayfada kalır. `useToast()` kısa bir ileti gösterir, `useConfirm()` soru sorar ve yanıtı bekler.',
        )}
      />

      <Chapter
        id="login"
        text={L(
          '`LoginScreen` collects the username and password and shows the error text you return. Your server checks them and starts the session. Leave out `onForgotPassword` to hide “Lost your password?”.',
          '`LoginScreen` kullanıcı adını ve parolayı alır, döndürdüğünüz hata metnini gösterir. Denetimi ve oturumu sunucunuz yapar. “Parolanızı mı unuttunuz?” bağlantısını gizlemek için `onForgotPassword` vermeyin.',
        )}
        code={`if (!user) {
  return (
    <LoginScreen
      siteName="${L('My Site', 'Sitem')}"
      onLogin={async ({ username, password, remember }) => {
        const response = await fetch('/api/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password, remember }),
        });
        if (response.status === 401) return '${L('Wrong username or password.', 'Kullanıcı adı veya parola yanlış.')}';
        if (!response.ok) throw new Error(response.statusText);
        setUser(await response.json());
      }}
      onForgotPassword={({ username }) => requestReset(username)}
    />
  );
}`}
      />

      <Chapter
        id="api"
        text={L(
          'The components never load or save anything. You fetch the data, pass it in, and save it when they call you back. This is a complete panel with a list, an editor and saving; change the two functions at the top for your API.',
          'Bileşenler hiçbir veriyi kendileri yüklemez veya kaydetmez. Veriyi siz çeker, içeri verir, size geri bildirdiklerinde kaydedersiniz. Aşağıdaki, listesi, editörü ve kaydı olan eksiksiz bir paneldir; en üstteki iki işlevi kendi API’nize göre değiştirin.',
        )}
        code={fullPanel(lang === 'tr' ? readmeTr : readmeEn)}
      >
        <p>
          {L('For comments, menus and users, look at the sample panel. All its reading and saving is in one file, ', 'Yorumlar, menüler ve kullanıcılar için örnek panele bakın. Tüm okuma ve kaydetme tek dosyadadır: ')}
          <a className="cl-link" href="https://github.com/eyupfidan/classic-admin/blob/main/demo/panel/store.js">
            store.js
          </a>
          .
        </p>
        <Button onClick={() => go('panel')}>{L('Open the sample panel', 'Örnek paneli aç')}</Button>
      </Chapter>

      <Chapter
        id="typescript"
        text={L(
          'The types come with the package and your editor shows the description of every prop. `ListTable` knows the type of your rows.',
          'Tipler paketle birlikte gelir, editörünüz her özelliğin açıklamasını gösterir. `ListTable` satırlarınızın tipini tanır.',
        )}
        code={`import { ListTable, type Column } from 'classic-admin';

type Post = { id: number; title: string; words: number };

const columns: Column<Post>[] = [
  { key: 'title', label: '${L('Title', 'Başlık')}', sortable: true },
  { key: 'words', label: '${L('Words', 'Sözcük')}', render: (post) => post.words.toLocaleString() },
];

<ListTable rows={posts} columns={columns} />`}
      />

      <Chapter
        id="look"
        text={L(
          'Pick one of nine color schemes, or set your own accent color. English is the default and Turkish is included; in any other language, texts you leave out stay English.',
          'Dokuz renk düzeninden birini seçin veya kendi vurgu renginizi verin. Varsayılan dil İngilizce, Türkçe hazır gelir; ekleyeceğiniz başka bir dilde yazmadığınız metinler İngilizce kalır.',
        )}
        code={`import { ClassicProvider, defineLocale } from 'classic-admin';

const de = defineLocale({
  code: 'de',
  publish: 'Veröffentlichen',
  saveDraft: 'Entwurf speichern',
});

<ClassicProvider
  scheme="midnight"
  locale={de}
  style={{ '--cl-accent': '#7a1f5c', '--cl-accent-hover': '#5f1748' }}
>
  …
</ClassicProvider>`}
      />

      <Chapter
        id="live"
        text={L(
          'Classic Admin is the interface only. Your server still has to do three things:',
          'Klasik Admin yalnızca arayüzdür. Şu üç iş sunucunuzda kalır:',
        )}
      >
        <ul className="demo-list">
          <li>{L('Check who is logged in on every request.', 'Her istekte kimin giriş yaptığını denetlemek.')}</li>
          <li>{L('Check what that person may read, change and delete.', 'O kişinin neyi okuyup değiştirebileceğini ve silebileceğini denetlemek.')}</li>
          <li>{L('Clean the HTML again before storing it. The filter in the browser can be bypassed.', 'HTML’i saklamadan önce yeniden temizlemek. Tarayıcıdaki filtre aşılabilir.')}</li>
        </ul>
      </Chapter>
    </>
  );
}
