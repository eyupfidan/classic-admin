import { useRef, useState } from 'react';
import {
  Article,
  AttachmentDetails,
  AutosaveStatus,
  Button,
  CategoryBox,
  ClassicEditor,
  FeaturedImage,
  galleryHTML,
  GalleryPicker,
  ImageEditor,
  MediaGrid,
  MediaPicker,
  Permalink,
  PostBox,
  PostLockDialog,
  PublishBox,
  RevisionCompare,
  TitleInput,
  useAutosave,
  useToast,
} from '../../src/index.js';
import { useL } from '../i18n.js';
import photo from '../photo.jpg';

const photos = [
  { id: 1, src: 'images/kapadokya.jpg', title: 'kapadokya.jpg', alt: 'Kapadokya' },
  { id: 2, src: 'images/goreme.jpg', title: 'goreme.jpg', alt: 'Göreme' },
  { id: 3, src: 'images/balonlar.jpg', title: 'balonlar.jpg', alt: 'Balon' },
];

export function ClassicEditorExample() {
  const L = useL();
  const editor = useRef(null);
  const [picking, setPicking] = useState(false);
  const [html, setHtml] = useState(
    L(
      '<h2>First stop</h2>\n<p>The sun was still <strong>behind the ridge</strong> when we reached the hill.</p>\n<ul><li>Tea</li><li>Camera</li></ul>',
      '<h2>İlk durak</h2>\n<p>Tepeye vardığımızda güneş henüz <strong>sırtların gerisindeydi</strong>.</p>\n<ul><li>Çay</li><li>Fotoğraf makinesi</li></ul>',
    ),
  );
  return (
    <>
      <ClassicEditor ref={editor} value={html} onChange={setHtml} height={220} onAddMedia={() => setPicking(true)} />
      <MediaPicker
        open={picking}
        onClose={() => setPicking(false)}
        items={photos}
        onSelect={(file) => editor.current.insertHTML(`<img src="${file.src}" alt="${file.alt}">`)}
      />
    </>
  );
}

export function TitleExample() {
  const L = useL();
  const [title, setTitle] = useState(L('Sunrise in Cappadocia', 'Kapadokya’da gün doğumu'));
  const [slug, setSlug] = useState(L('sunrise-in-cappadocia', 'kapadokyada-gun-dogumu'));
  return (
    <>
      <TitleInput value={title} onChange={setTitle} />
      <Permalink base="https://rotadefteri.example/" slug={slug} onChange={setSlug} />
    </>
  );
}

export function PublishBoxExample() {
  const [status, setStatus] = useState('draft');
  const [visibility, setVisibility] = useState('public');
  const [date, setDate] = useState(null);
  const toast = useToast();
  return (
    <div className="demo-narrow">
      <PublishBox
        status={status}
        onSave={setStatus}
        visibility={visibility}
        onVisibilityChange={setVisibility}
        date={date}
        onDateChange={setDate}
        onPreview={() => toast('…')}
        onTrash={() => setStatus('draft')}
      />
    </div>
  );
}

export function CategoryBoxExample() {
  const L = useL();
  const [options, setOptions] = useState([
    { value: 'travel', label: L('Travel guides', 'Gezi rehberleri') },
    { value: 'cappadocia', label: L('Cappadocia', 'Kapadokya'), depth: 1 },
    { value: 'photo', label: L('Photography', 'Fotoğraf') },
    { value: 'general', label: L('General', 'Genel') },
  ]);
  const [value, setValue] = useState(['travel']);
  return (
    <div className="demo-narrow">
      <PostBox title={L('Categories', 'Kategoriler')}>
        <CategoryBox
          options={options}
          value={value}
          onChange={setValue}
          popular={['travel', 'photo']}
          onCreate={(name) => {
            setOptions([...options, { value: name, label: name }]);
            setValue([...value, name]);
          }}
        />
      </PostBox>
    </div>
  );
}

export function FeaturedImageExample() {
  const L = useL();
  const [image, setImage] = useState(photos[1]);
  return (
    <div className="demo-narrow">
      <PostBox title={L('Featured image', 'Öne çıkan görsel')}>
        <FeaturedImage image={image} onPick={() => setImage(photos[2])} onRemove={() => setImage(null)} />
      </PostBox>
    </div>
  );
}

export function MediaGridExample() {
  const [value, setValue] = useState([2]);
  return <MediaGrid items={photos} value={value} onChange={setValue} multiple />;
}

export function ArticleExample() {
  const L = useL();
  return (
    <Article
      title={L('An afternoon on the ferry', 'Vapurda bir öğleden sonra')}
      html={L('<p>The ferry left a trail of foam behind.</p>', '<p>Vapurun arkasında köpüklü bir yol açıldı.</p>')}
    />
  );
}

export function RevisionCompareExample() {
  const L = useL();
  const toast = useToast();
  const title = L('Sunrise in Cappadocia', 'Kapadokya’da gün doğumu');
  return (
    <RevisionCompare
      revisions={[
        { id: 1, date: '2026-12-27T20:14:00', author: 'Deniz Aksoy', title: L('Cappadocia', 'Kapadokya'), content: L('<p>We left the hotel at five.</p>', '<p>Otelden beşte çıktık.</p>') },
        {
          id: 2,
          date: '2026-12-28T08:30:00',
          author: 'Ada Kaya',
          autosave: true,
          title,
          content: L('<p>We left the hotel at five in the morning.</p>\n<p>It was still dark.</p>', '<p>Otelden sabah beşte çıktık.</p>\n<p>Hava hâlâ karanlıktı.</p>'),
        },
        {
          id: 3,
          date: '2026-12-28T09:42:00',
          author: 'Deniz Aksoy',
          title,
          content: L('<p>We left the hotel at five in the morning.</p>\n<p>The first balloons were rising.</p>', '<p>Otelden sabah beşte çıktık.</p>\n<p>İlk balonlar yükseliyordu.</p>'),
        },
      ]}
      onRestore={(revision) => toast(L('Restored: ', 'Geri yüklendi: ') + revision.title, { type: 'success' })}
    />
  );
}

export function ImageEditorExample() {
  const L = useL();
  const toast = useToast();
  const [src, setSrc] = useState(photo);
  return (
    <ImageEditor
      src={src}
      onSave={(file, { width, height }) => {
        // Upload `file` to your server here.
        setSrc(URL.createObjectURL(file));
        toast(L(`Saved: ${width} × ${height}`, `Kaydedildi: ${width} × ${height}`), { type: 'success' });
      }}
    />
  );
}

export function GalleryExample() {
  const L = useL();
  const [open, setOpen] = useState(false);
  const [html, setHtml] = useState(() => galleryHTML([{ ...photos[1], caption: 'Göreme' }, photos[2]], 2));
  return (
    <>
      <Button icon="format-gallery" onClick={() => setOpen(true)}>
        {L('Create Gallery', 'Galeri oluştur')}
      </Button>
      <div style={{ height: 16 }} />
      <Article html={html} />
      <GalleryPicker open={open} onClose={() => setOpen(false)} items={photos} onInsert={(items, columns) => setHtml(galleryHTML(items, columns))} />
    </>
  );
}

export function AttachmentDetailsExample() {
  const L = useL();
  const [files, setFiles] = useState(photos.map((file) => ({ ...file, type: 'image/jpeg', width: 1600, height: 996, size: 374_739, date: '2026-12-12' })));
  const [index, setIndex] = useState(-1);
  return (
    <>
      <MediaGrid items={files} onOpen={(file) => setIndex(files.indexOf(file))} captions={false} />
      <AttachmentDetails
        item={files[index] ?? null}
        onClose={() => setIndex(-1)}
        onChange={(patch) => setFiles(files.map((file, i) => (i === index ? { ...file, ...patch } : file)))}
        onPrevious={index > 0 ? () => setIndex(index - 1) : undefined}
        onNext={index < files.length - 1 ? () => setIndex(index + 1) : undefined}
        onDelete={() => {
          setFiles(files.filter((_, i) => i !== index));
          setIndex(-1);
        }}
      />
      {!files.length && <Button onClick={() => setFiles(photos)}>{L('Bring them back', 'Geri getir')}</Button>}
    </>
  );
}

export function AutosaveExample() {
  const L = useL();
  const [text, setText] = useState(L('<p>Type something and wait two seconds.</p>', '<p>Bir şey yazın ve iki saniye bekleyin.</p>'));
  const autosave = useAutosave(
    text,
    async () => {
      // Send the draft to your server here. Throw when it fails.
      await new Promise((resolve) => setTimeout(resolve, 700));
    },
    { delay: 2000 },
  );
  return <ClassicEditor value={text} onChange={setText} height={120} status={<AutosaveStatus status={autosave.status} savedAt={autosave.savedAt} />} />;
}

export function PostLockExample() {
  const L = useL();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>{L('Open a post someone is editing', 'Başkasının düzenlediği yazıyı aç')}</Button>
      <PostLockDialog
        open={open}
        name="Ada Kaya"
        since="2026-12-30T18:05:00"
        onBack={() => setOpen(false)}
        onTakeOver={() => {
          setOpen(false);
          toast(L('You are editing now.', 'Artık siz düzenliyorsunuz.'));
        }}
      />
    </>
  );
}
