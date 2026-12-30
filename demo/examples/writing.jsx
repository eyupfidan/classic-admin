import { useRef, useState } from 'react';
import {
  Article,
  CategoryBox,
  ClassicEditor,
  FeaturedImage,
  MediaGrid,
  MediaPicker,
  Permalink,
  PostBox,
  PublishBox,
  TitleInput,
  useToast,
} from '../../src/index.js';
import { useL } from '../i18n.js';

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
