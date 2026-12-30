import * as basics from './examples/basics.jsx';
import * as data from './examples/data.jsx';
import * as feedback from './examples/feedback.jsx';
import * as forms from './examples/forms.jsx';
import * as layout from './examples/layout.jsx';
import * as navigation from './examples/navigation.jsx';
import * as site from './examples/site.jsx';
import * as writing from './examples/writing.jsx';

// Documented components, example, Turkish summary, white background, code when it differs from the example
const item = (names, Example, tr, white = false, code) => ({ id: names[0], names, Example, tr, white, code });

/** Components that existed in the original page; everything else was designed for this library. */
export const original = new Set(
  'Button Icon AdminShell AdminBar AdminMenu PageHeader ScreenMeta PostBox Card FilterLinks SearchBox ListTable RowActions Tabs MetaList CategoryBox TagInput FeaturedImage MediaGrid MediaPicker Modal ClassicEditor TitleInput Permalink PublishBox Article Checkbox TextInput Textarea Select Field ClassicProvider'.split(
    ' ',
  ),
);

export const groups = [
  {
    id: 'basics',
    icon: 'screenoptions',
    en: 'Basics',
    tr: 'Temel',
    items: [
      item(['Button'], basics.ButtonExample, 'Klasik panel düğmesi. `href` verilirse bağlantı olur.'),
      item(['ButtonGroup'], basics.ButtonGroupExample, 'Düğmeleri tek bir parçalı denetimde birleştirir.'),
      item(['SplitButton'], basics.SplitButtonExample, 'Ana işlem ve okun arkasında daha seyrek kullanılan seçenekler.'),
      item(['Icon'], basics.IconExample, 'Dashicons simgesi. Tek başına anlam taşıyorsa `label` verin.'),
      item(['Badge', 'CountBubble'], basics.BadgeExample, 'Küçük durum etiketi ve menülerdeki yuvarlak sayaç.'),
      item(['Avatar'], basics.AvatarExample, 'Kare kullanıcı resmi. Resim yoksa baş harfleri gösterir.'),
      item(['Kbd'], basics.KbdExample, 'Klavye tuşu.'),
      item(['Spinner', 'ProgressBar', 'Skeleton'], basics.LoadingExample, 'Bekleme göstergeleri: çark, ilerleme çubuğu ve yer tutucu.'),
    ],
  },
  {
    id: 'forms',
    icon: 'feedback',
    en: 'Forms',
    tr: 'Formlar',
    items: [
      item(['Field', 'TextInput', 'Textarea'], forms.TextInputExample, 'Etiket, yardım ve hata metnini denetime bağlar.'),
      item(['SettingsTable', 'Select'], forms.SettingsTableExample, 'Ayarlar ekranının iki sütunlu düzeni.'),
      item(['Checkbox', 'CheckboxGroup', 'RadioGroup', 'Switch'], forms.ChoiceExample, 'Onay kutusu, seçenek düğmesi ve anahtar.'),
      item(['NumberInput', 'Slider'], forms.NumberExample, 'Artırma düğmeli sayı alanı ve kaydırıcı.'),
      item(['PasswordInput'], forms.PasswordExample, 'Göster düğmesi ve güç çubuğu olan parola alanı.'),
      item(['SearchBox'], forms.SearchExample, 'Arama alanı ve düğmesi.'),
      item(['Combobox'], forms.ComboboxExample, 'İçine yazılabilen seçim kutusu. Aksan ve büyük harf fark etmez.'),
      item(['TagInput'], forms.TagInputExample, 'Klasik etiket kutusu: yazın, virgülle ayırın, ✕ ile kaldırın.'),
      item(['DateInput', 'Calendar'], forms.DateExample, 'Tarih alanı ve ay takvimi. Ok tuşlarıyla gezilir.', true),
      item(['ColorPicker'], forms.ColorExample, 'Klasik “Renk seç” düğmesi, renk alanı ve paletiyle.'),
      item(['FileDrop'], forms.FileDropExample, 'Kesik çizgili yükleme alanı. Tür ve boyutu denetler.'),
      item(['SchemePicker'], forms.SchemePickerExample, 'Profil ekranındaki renk düzeni seçici.'),
    ],
  },
  {
    id: 'layout',
    icon: 'layout',
    en: 'Layout',
    tr: 'Yerleşim',
    items: [
      item(['AdminShell', 'ClassicProvider', 'EditorLayout'], layout.AdminShellExample, 'Sayfa çerçevesi: üstte çubuk, yanda koyu menü, yanında içerik.', false, layout.shellCode),
      item(['AdminBar', 'AdminBarItem'], layout.AdminBarExample, 'Üstteki koyu araç çubuğu.'),
      item(['AdminMenu'], layout.AdminMenuExample, 'Koyu yan menü. Etkin grup alt menüsünü açık tutar, diğerleri üzerine gelince açar.'),
      item(['PageHeader', 'ScreenMeta'], layout.PageHeaderExample, 'Sayfa başlığı ve üst çubuktan sarkan “Ekran tercihleri” sekmeleri.'),
      item(['PostBox'], layout.PostBoxExample, 'Editörün çevresindeki katlanan beyaz kutu.'),
      item(['Card', 'CardGrid'], layout.CardExample, 'Düz beyaz kutu ve sığdığı kadar sütun.'),
      item(['LoginScreen'], layout.LoginScreenExample, 'Parola sıfırlama adımı olan tam sayfa giriş formu. Parolayı sunucunuz denetler.'),
      item(['WelcomePanel'], layout.WelcomePanelExample, 'Başlangıç ekranının üstündeki büyük karşılama kutusu.'),
    ],
  },
  {
    id: 'navigation',
    icon: 'menu-alt3',
    en: 'Navigation',
    tr: 'Gezinme',
    items: [
      item(['Tabs'], navigation.TabsExample, 'Klasör sekmeleri ve kutu içindeki küçük biçimi.', true),
      item(['FilterLinks'], navigation.FilterLinksExample, 'Listelerin üstündeki “Tümü | Yayımlanmış | Taslak” satırı.'),
      item(['Pagination'], navigation.PaginationExample, 'İlk, önceki, sayfa alanı, sonraki, son.'),
      item(['Breadcrumbs'], navigation.BreadcrumbsExample, 'Bulunulan sayfaya giden yol.'),
      item(['Stepper'], navigation.StepperExample, 'Çok adımlı kurulumda ilerleme. Biten adımlara dönülebilir.'),
      item(['Accordion'], navigation.AccordionExample, 'Menü düzenleyicideki gibi katlanan bölümler.'),
      item(['DropdownMenu'], navigation.DropdownMenuExample, 'Herhangi bir düğmeden açılan menü. Klavyeyle tam kullanılır.'),
      item(['CommandPalette'], navigation.CommandPaletteExample, 'Uygulamadaki tüm işlemler için arama kutusu.'),
    ],
  },
  {
    id: 'data',
    icon: 'editor-table',
    en: 'Data',
    tr: 'Veri',
    items: [
      item(['ListTable', 'RowActions'], data.ListTableExample, 'Sıralama, seçim, toplu işlem ve sayfalama içeren çizgili tablo. Telefonda satırlar açılır.'),
      item(['QuickEdit'], data.QuickEditExample, 'Satırın içinde açılan düzenleme formu; seçilen satırlar için toplu düzenleme de yapar. Satırlar renklendirilebilir ve altlarında bildirim taşıyabilir.'),
      item(['SortableList'], data.SortableListExample, 'Menü düzenleyici listesi. Sürükleyin veya düğmeleri kullanın.'),
      item(['TreeView'], data.TreeViewExample, 'Klavyeyle gezilen klasör ağacı.'),
      item(['GlanceList', 'MetaList'], data.GlanceExample, '“Bir bakışta” sayaçları ve simgeli bilgi satırları.'),
      item(['Timeline'], data.TimelineExample, 'Tarihli olaylar.', true),
      item(['CommentItem'], data.CommentExample, 'Denetim bağlantılarıyla bir yorum.'),
      item(['ExtensionCard'], data.ExtensionCardExample, '“Eklenti ekle” ekranındaki kart.'),
      item(['ThemeCard'], data.ThemeCardExample, '“Temalar” ekranındaki kart.'),
      item(['Rating'], data.RatingExample, 'Yıldızlı puan. `onChange` verilirse tıklanabilir.'),
      item(['CodeBlock'], data.CodeBlockExample, 'Kopyala düğmeli kod metni.'),
    ],
  },
  {
    id: 'feedback',
    icon: 'megaphone',
    en: 'Feedback',
    tr: 'Geri bildirim',
    items: [
      item(['Notice'], feedback.NoticeExample, 'İçeriğin üstündeki renkli kenarlı bildirim.'),
      item(['useToast'], feedback.ToastExample, 'Ekranın altında kısa süre görünen ileti.'),
      item(['Modal'], feedback.ModalExample, 'Yerel `<dialog>` üzerine kurulu pencere.'),
      item(['ConfirmDialog', 'useConfirm'], feedback.ConfirmExample, 'Evet/hayır sorusu. `useConfirm()` bir söz (promise) döndürür.'),
      item(['Drawer'], feedback.DrawerExample, 'Pencerenin bir kenarını kaplayan panel.'),
      item(['Popover', 'Tooltip'], feedback.PopoverExample, 'Düğmeden açılan serbest içerikli kutu ve kısa ipucu.'),
      item(['Tour'], feedback.TourExample, 'Ekranın bölümlerini küçük kutularla sırayla tanıtır.'),
      item(['EmptyState'], feedback.EmptyStateExample, 'Liste boşken gösterilen alan.', true),
    ],
  },
  {
    id: 'writing',
    icon: 'edit',
    en: 'Writing',
    tr: 'Yazı',
    items: [
      item(['ClassicEditor'], writing.ClassicEditorExample, 'Görsel ve Metin sekmeli klasik editör. TinyMCE gerektirmez, çıktısı temizlenmiş HTML’dir.'),
      item(['TitleInput', 'Permalink'], writing.TitleExample, 'Büyük başlık alanı ve kalıcı bağlantı satırı.'),
      item(['PublishBox'], writing.PublishBoxExample, 'Durum, görünürlük, tarih ve kaydetme düğmeleri.'),
      item(['CategoryBox'], writing.CategoryBoxExample, 'Sekmeli kategori kutusu ve ekleme formu.'),
      item(['FeaturedImage', 'MediaPicker'], writing.FeaturedImageExample, 'Öne çıkan görsel kutusu ve ortam penceresi.'),
      item(['MediaGrid'], writing.MediaGridExample, 'Görsel karoları, isteğe bağlı seçimle.'),
      item(['AttachmentDetails'], writing.AttachmentDetailsExample, 'Ortam dosyasının ayrıntıları. Yazdıkça kaydeder, oklarla diğer dosyaya geçer.'),
      item(['ImageEditor'], writing.ImageEditorExample, 'Görseli tarayıcıda kırpar, döndürür, çevirir ve ölçekler. Özgün dosya değişmez.', true),
      item(['GalleryPicker'], writing.GalleryExample, 'Görselleri seçip sıralayarak alt yazılı galeri oluşturur.', true),
      item(['RevisionCompare'], writing.RevisionCompareExample, 'Yazının kayıtlı sürümlerini karşılaştırır ve eskisini geri yükler.'),
      item(['AutosaveStatus'], writing.AutosaveExample, 'Yazarken kendiliğinden kaydeder: `useAutosave()` ve durum satırı.'),
      item(['PostLockDialog'], writing.PostLockExample, 'Yazıyı o anda başka birinin düzenlediğini bildirir.'),
      item(['Article'], writing.ArticleExample, 'Yazıyı okurun gördüğü biçimde gösterir.', true),
    ],
  },
  {
    id: 'site',
    icon: 'admin-appearance',
    en: 'Site',
    tr: 'Site',
    items: [
      item(['BoxBoard'], site.BoxBoardExample, 'Kullanıcının sürükleyerek yerleştirdiği, katladığı ve gizlediği kutular.'),
      item(['WidgetAreas'], site.WidgetAreasExample, 'Kenar çubuğu ve alt bilgi gibi alanlara bileşen yerleştirme ekranı.'),
      item(['Customizer'], site.CustomizerExample, 'Solda ayarlar, sağda canlı ön izleme.'),
      item(['CodeEditor'], site.CodeEditorExample, 'Satır numaralı, renkli kod alanı. Tab girinti ekler.'),
      item(['SiteHealth'], site.SiteHealthExample, 'Kendi denetimlerinizin sonuçları, acil olanlar önde.'),
    ],
  },
];
