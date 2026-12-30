import './styles/index.css';

export { ClassicProvider } from './components/ClassicProvider.jsx';
export { useAutosave } from './lib/autosave.js';
export { useConfirm, useStrings, useToast } from './lib/hooks.js';
export { defineLocale, locales } from './locales/index.js';
export { iconNames } from './lib/icons.js';
export { formatDate, slugify } from './lib/utils.js';
export { galleryHTML, splitContent } from './lib/gallery.js';
export { sanitizeHTML } from './lib/sanitize.js';

// Basics
export { Icon } from './components/Icon.jsx';
export { Button, ButtonGroup, SplitButton } from './components/Button.jsx';
export { Avatar, Badge, CountBubble, Kbd } from './components/Badge.jsx';
export { ProgressBar, Skeleton, Spinner } from './components/Spinner.jsx';

// Forms
export { Field, SettingsTable } from './components/Field.jsx';
export {
  Checkbox,
  CheckboxGroup,
  NumberInput,
  PasswordInput,
  RadioGroup,
  SearchBox,
  Select,
  Slider,
  Switch,
  Textarea,
  TextInput,
} from './components/Inputs.jsx';
export { Combobox, TagInput } from './components/Combobox.jsx';
export { Calendar, DateInput } from './components/Calendar.jsx';
export { ColorPicker } from './components/ColorPicker.jsx';
export { FileDrop } from './components/FileDrop.jsx';
export { SchemePicker, schemes } from './components/SchemePicker.jsx';

// Layout
export { AdminShell } from './components/AdminShell.jsx';
export { AdminBar, AdminBarItem } from './components/AdminBar.jsx';
export { AdminMenu } from './components/AdminMenu.jsx';
export { LoginScreen } from './components/LoginScreen.jsx';
export { Card, CardGrid, EditorLayout, PageHeader, PostBox, ScreenMeta, WelcomePanel } from './components/Layout.jsx';

// Navigation
export { Tabs } from './components/Tabs.jsx';
export { Accordion, Breadcrumbs, CommandPalette, FilterLinks, Pagination, Stepper } from './components/Navigation.jsx';
export { DropdownMenu } from './components/DropdownMenu.jsx';

// Data
export { ListTable, RowActions } from './components/ListTable.jsx';
export { QuickEdit } from './components/QuickEdit.jsx';
export {
  CodeBlock,
  CommentItem,
  ExtensionCard,
  GlanceList,
  MetaList,
  Rating,
  SortableList,
  ThemeCard,
  Timeline,
  TreeView,
} from './components/DataDisplay.jsx';

// Feedback
export { EmptyState, Notice } from './components/Notice.jsx';
export { ConfirmDialog, Drawer, Modal } from './components/Modal.jsx';
export { Popover, Tooltip } from './components/Popover.jsx';

// Writing
export { ClassicEditor } from './components/ClassicEditor.jsx';
export { Article, Permalink, PublishBox, TitleInput } from './components/Post.jsx';
export { CategoryBox, FeaturedImage, MediaGrid, MediaPicker } from './components/Media.jsx';
export { AttachmentDetails, GalleryPicker } from './components/Attachments.jsx';
export { ImageEditor } from './components/ImageEditor.jsx';
export { AutosaveStatus, PostLockDialog, Tour } from './components/Editing.jsx';
export { RevisionCompare } from './components/RevisionCompare.jsx';

// Site
export { BoxBoard } from './components/BoxBoard.jsx';
export { CodeEditor } from './components/CodeEditor.jsx';
export { Customizer } from './components/Customizer.jsx';
export { SiteHealth } from './components/SiteHealth.jsx';
export { WidgetAreas } from './components/WidgetAreas.jsx';
