import { useState } from 'react';
import {
  Checkbox,
  CheckboxGroup,
  ColorPicker,
  Combobox,
  DateInput,
  Calendar,
  Field,
  FileDrop,
  NumberInput,
  PasswordInput,
  RadioGroup,
  SchemePicker,
  SearchBox,
  Select,
  SettingsTable,
  Slider,
  Switch,
  TagInput,
  Textarea,
  TextInput,
  useToast,
} from '../../src/index.js';
import { useL } from '../i18n.js';

export function TextInputExample() {
  const L = useL();
  const [domain, setDomain] = useState('rota defteri');
  const bad = !/^[a-z0-9.-]+$/i.test(domain);
  return (
    <div>
      <Field label={L('Site Title', 'Site başlığı')} required>
        <TextInput defaultValue="Rota Defteri" />
      </Field>
      <Field
        label={L('Site address', 'Site adresi')}
        help={L('Letters, digits, dots and hyphens.', 'Harf, rakam, nokta ve tire.')}
        error={bad && L('The address cannot contain spaces.', 'Adres boşluk içeremez.')}
      >
        <TextInput prefix="https://" value={domain} onChange={setDomain} />
      </Field>
      <Field label={L('Excerpt', 'Özet')}>
        <Textarea placeholder={L('A short summary of the post', 'Yazının kısa özeti')} />
      </Field>
    </div>
  );
}

export function SettingsTableExample() {
  const L = useL();
  return (
    <SettingsTable>
      <Field label={L('Tagline', 'Slogan')} help={L('In a few words, explain what this site is about.', 'Sitenin ne hakkında olduğunu birkaç sözcükle anlatın.')}>
        <TextInput defaultValue={L('Notes from the road', 'Yoldan notlar')} />
      </Field>
      <Field label={L('New User Default Role', 'Yeni kullanıcı rolü')}>
        <Select options={[L('Subscriber', 'Abone'), L('Author', 'Yazar'), L('Editor', 'Editör')]} />
      </Field>
      <Field label={L('Blog pages show at most', 'Sayfa başına yazı')}>
        <NumberInput defaultValue={10} min={1} max={100} suffix={L('posts', 'yazı')} />
      </Field>
      <Field group label={L('Your homepage displays', 'Ana sayfada göster')}>
        <RadioGroup
          defaultValue="posts"
          options={[
            { value: 'posts', label: L('Your latest posts', 'Son yazılar') },
            { value: 'page', label: L('A static page', 'Sabit bir sayfa') },
          ]}
        />
      </Field>
    </SettingsTable>
  );
}

export function ChoiceExample() {
  const L = useL();
  const [topics, setTopics] = useState(['travel']);
  const options = [
    { value: 'travel', label: L('Travel', 'Gezi') },
    { value: 'photo', label: L('Photography', 'Fotoğraf') },
    { value: 'food', label: L('Food', 'Yemek') },
  ];
  return (
    <div className="cl-card-grid" style={{ '--cl-min': '200px' }}>
      <div>
        <Checkbox
          label={L('All topics', 'Tüm konular')}
          checked={topics.length === options.length}
          indeterminate={topics.length > 0 && topics.length < options.length}
          onChange={(on) => setTopics(on ? options.map((o) => o.value) : [])}
        />
        <CheckboxGroup options={options} value={topics} onChange={setTopics} />
      </div>
      <Field group label={L('Visibility', 'Görünürlük')}>
        <RadioGroup
          defaultValue="public"
          options={[
            { value: 'public', label: L('Public', 'Herkese açık') },
            { value: 'private', label: L('Private', 'Özel'), help: L('Only editors can see it.', 'Yalnızca editörler görür.') },
          ]}
        />
      </Field>
      <div className="demo-stack">
        <Switch label={L('Allow comments', 'Yorumlara izin ver')} defaultChecked />
        <Switch label={L('Send email notifications', 'E-posta bildirimi gönder')} />
      </div>
    </div>
  );
}

export function NumberExample() {
  const L = useL();
  return (
    <div className="demo-stack">
      <NumberInput aria-label={L('Width', 'Genişlik')} defaultValue={1024} step={8} min={0} suffix="px" />
      <Slider aria-label={L('Image quality', 'Görsel kalitesi')} defaultValue={82} format={(n) => `${n}%`} />
    </div>
  );
}

export function PasswordExample() {
  const L = useL();
  return (
    <Field label={L('New password', 'Yeni parola')} help={L('Mix letters, digits and symbols.', 'Harf, rakam ve simge karıştırın.')}>
      <PasswordInput meter defaultValue="rota2026" />
    </Field>
  );
}

export function SearchExample() {
  const L = useL();
  const toast = useToast();
  return <SearchBox label={L('Search Posts', 'Yazılarda ara')} onSearch={(q) => q && toast(`“${q}”`)} style={{ maxWidth: 360 }} />;
}

export function ComboboxExample() {
  const L = useL();
  return (
    <Field label={L('City', 'Şehir')} help={L('Try “izm” or “sanli”.', '“izm” veya “sanli” yazmayı deneyin.')}>
      <Combobox
        placeholder={L('Pick a city', 'Şehir seçin')}
        options={[
          { value: '06', label: 'Ankara', hint: '06' },
          { value: '07', label: 'Antalya', hint: '07' },
          { value: '34', label: 'İstanbul', hint: '34' },
          { value: '35', label: 'İzmir', hint: '35' },
          { value: '50', label: 'Nevşehir', hint: '50' },
          { value: '63', label: 'Şanlıurfa', hint: '63' },
        ]}
      />
    </Field>
  );
}

export function TagInputExample() {
  return (
    <TagInput
      className="demo-narrow"
      defaultValue={['Kapadokya', 'Göreme']}
      suggestions={['Kapadokya', 'Göreme', 'Ürgüp', 'Uçhisar', 'Avanos', 'İstanbul']}
    />
  );
}

export function DateExample() {
  const L = useL();
  const [day, setDay] = useState('2026-12-28');
  return (
    <div className="demo-row" style={{ alignItems: 'flex-start', gap: 30 }}>
      <Field label={L('Publish on', 'Yayın tarihi')}>
        <DateInput value={day} onChange={setDay} />
      </Field>
      <Calendar key={day} value={day} onChange={setDay} marked={['2026-12-09', '2026-12-17']} />
    </div>
  );
}

export function ColorExample() {
  const [color, setColor] = useState('#2271b1');
  return (
    <div className="demo-row">
      <ColorPicker value={color} onChange={setColor} />
      <code>{color ?? '–'}</code>
    </div>
  );
}

export function FileDropExample() {
  const L = useL();
  const toast = useToast();
  return (
    <FileDrop
      accept="image/jpeg,image/png,image/webp,image/gif"
      maxSize={750_000}
      onFiles={(files) => toast(L('Received: ', 'Alındı: ') + files.map((f) => f.name).join(', '))}
    />
  );
}

export function SchemePickerExample() {
  return <SchemePicker />;
}
