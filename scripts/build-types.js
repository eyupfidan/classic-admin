// Writes dist/classic-admin.d.ts from the JSDoc blocks, so the types cannot drift from the code.
// The build fails when a prop is undocumented or a documented type is unknown.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { icons } from '../src/lib/icons.js';
import { en } from '../src/locales/en.js';
import { readComponents } from './jsdoc.js';

/** The element that receives all other props. Components that are not listed use a div. */
const elements = {
  article: 'Article CommentItem ExtensionCard ThemeCard',
  button: 'AdminBarItem Button ColorPicker DateInput SplitButton',
  dialog: 'AttachmentDetails Drawer Modal',
  form: 'QuickEdit SearchBox',
  header: 'AdminBar',
  input: 'Checkbox Combobox NumberInput PasswordInput Slider Switch TagInput TextInput TitleInput',
  kbd: 'Kbd',
  main: 'LoginScreen',
  nav: 'AdminMenu Breadcrumbs Pagination',
  ol: 'Stepper Timeline',
  section: 'Card PostBox PublishBox WelcomePanel',
  select: 'Select',
  span: 'AutosaveStatus Avatar Badge CountBubble Icon Rating Spinner',
  textarea: 'CodeEditor Textarea',
  ul: 'FilterLinks GlanceList MediaGrid MetaList SortableList TreeView',
};

const generics = {
  GalleryPicker: ['Item extends MediaItem', 'Item'],
  ListTable: ['Row extends object', 'Row'],
  MediaGrid: ['Item extends MediaItem', 'Item'],
  MediaPicker: ['Item extends MediaItem', 'Item'],
  RevisionCompare: ['Item extends Revision', 'Item'],
  SortableList: ['Item extends SortableItem', 'Item'],
};

/** Short types from the documentation, spelled out for TypeScript. */
const types = {
  Function: '() => void',
  ReactElement: 'ReactElement<any>',
  Ref: 'Ref<ClassicEditorHandle>',
  '{name: string, src?: string}': '{ name: string; src?: string }',
  '{label: string, onSelect: Function, icon?: string, danger?: boolean}[]': 'MenuEntry[]',
  '{label, onSelect, icon, danger, checked, disabled, shortcut}[]': 'MenuEntry[]',
  '{id, label, icon, count, children}[]': 'AdminMenuEntry[]',
  '{label, onClick, href, danger}[]': 'RowAction[]',
  '{key, label, render, sortable, sortValue, width, align}[]': 'Column<Row>[]',
  '(row) => object[]': '(row: Row) => RowAction[]',
  '{key, dir}': 'Sort | null',
  '{key, dir}|null': 'Sort | null',
  '(sort: {key, dir}) => void': '(sort: Sort) => void',
  '{value, label}[]': '{ value: string; label: string }[]',
  '(string|{value, label, disabled})[]': '(string | Choice)[]',
  '(string|{value, label, help, disabled})[]': '(string | (Choice & { help?: string }))[]',
  '(string|{value, label, hint})[]': '(string | (Choice & { hint?: string }))[]',
  '(string|{value, label, depth})[]': '(string | { value: string; label: string; depth?: number })[]',
  '{icon, label, value, action}[]': '{ icon?: IconName; label: string; value?: ReactNode; action?: ReactNode }[]',
  '{icon, label, onClick, href}[]': '{ icon: IconName; label: string; onClick?: () => void; href?: string }[]',
  '{id, date, title, text, icon}[]': '{ id?: string | number; date: string; title: ReactNode; text?: ReactNode; icon?: IconName }[]',
  '{id, label, icon, children}[]': 'TreeNode[]',
  '{id, label, type, depth}[]': 'Item[]',
  '(items: object[]) => void': '(items: Item[]) => void',
  '(item) => ReactNode': '(item: Item) => ReactNode',
  '{id, src, alt, title}[]': 'Item[]',
  '(item) => void': '(item: Item) => void',
  '{src, alt}': '{ src: string; alt?: string } | null',
  '{label: string, content: ReactNode}[]': '{ label: string; content: ReactNode }[]',
  '{label, href, onClick}[]': '{ label: string; href?: string; onClick?: () => void }[]',
  '{id, title, content}[]': '{ id: string; title: ReactNode; content: ReactNode }[]',
  '{id, label, icon, group, hint, onSelect}[]': 'Command[]',
  '{id, label, count}[]': '{ id: string; label: string; count?: number }[]',
  '{id, label, count, content, disabled}[]': '{ id: string; label: ReactNode; count?: number; content?: ReactNode; disabled?: boolean }[]',
  '(string|{label, text})[]': '(string | { label: string; text?: string })[]',
  '(data: {username, password, remember}) => string|void|Promise<string|void>': '(data: { username: string; password: string; remember: boolean }) => string | void | Promise<string | void>',
  '(data: {username}) => string|void|Promise<string|void>': '(data: { username: string }) => string | void | Promise<string | void>',
  '(password: string) => 0|1|2|3': '(password: string) => 0 | 1 | 2 | 3',
  object: 'Record<string, unknown>',
  'Date|null': 'Date | null',
  'string|number|Date': 'string | number | Date',
  '(data: FormData) => void|Promise<void>': '(data: FormData) => void | Promise<void>',
  '{id, src, alt, title, caption, description, type, size, width, height, date}|null': 'Attachment | null',
  '(patch: {alt, title, caption, description}) => void': "(patch: Partial<Pick<Attachment, 'alt' | 'title' | 'caption' | 'description'>>) => void",
  '(items, columns: number) => void': '(items: (Item & { caption: string })[], columns: number) => void',
  '{id, title, content, footer}[]': '{ id: string; title: string; content: ReactNode; footer?: ReactNode }[]',
  '{columns, closed, hidden}': 'BoardLayout',
  '(layout: {columns, closed, hidden}) => void': '(layout: Required<BoardLayout>) => void',
  '{id, title, description, content}[]': '{ id: string; title: string; description?: ReactNode; content: ReactNode }[]',
  '{target, title, content, placement}[]': '{ target: string; title: string; content: ReactNode; placement?: Placement }[]',
  '(file: Blob, size: {width, height}) => void|Promise<void>': '(file: Blob, size: { width: number; height: number }) => void | Promise<void>',
  '(row, close: () => void) => ReactNode': '(row: Row, close: () => void) => ReactNode',
  '(rows, close: () => void) => ReactNode': '(rows: Row[], close: () => void) => ReactNode',
  "(row) => 'active'|'warning'|undefined": "(row: Row) => 'active' | 'warning' | undefined",
  '(row) => ReactNode': '(row: Row) => ReactNode',
  '{id, date, author, avatar, autosave, ...fields}[]': 'Item[]',
  '{key, label}[]': '{ key: Exclude<keyof Item, symbol | number>; label: string }[]',
  '(revision) => void|Promise<void>': '(revision: Item) => void | Promise<void>',
  '{id, title, badge, state, description, actions}[]': "{ id: string; title: string; badge?: string; state: 'critical' | 'recommended' | 'good'; description: ReactNode; actions?: ReactNode }[]",
  '{type, title, description, icon}[]': '{ type: string; title: string; description?: string; icon?: IconName }[]',
  '{id, title, description}[]': '{ id: string; title: string; description?: string }[]',
  '{[area]: {id, type, ...settings}[]}': 'Record<string, Widget[]>',
  '(value: {[area]: {id, type, ...settings}[]}) => void': '(value: Record<string, Widget[]>) => void',
  '(widget, update: (patch) => void) => ReactNode': '(widget: Widget, update: (patch: Partial<Widget>) => void) => ReactNode',
};
const own = {
  'Button.icon': 'IconName',
  'AdminBarItem.icon': 'IconName',
  'EmptyState.icon': 'IconName',
  'ExtensionCard.icon': 'IconName',
  'Icon.name': 'IconName',
  'SplitButton.onClick': '(event: MouseEvent<HTMLButtonElement>) => void',
  'ClassicProvider.locale': "'en' | 'tr' | (string & {}) | Locale",
  'ClassicProvider.strings': 'PartialLocale',
  'ClassicProvider.scheme': 'SchemeName | (string & {})',
  'SchemePicker.value': 'SchemeName | (string & {})',
  'SchemePicker.defaultValue': 'SchemeName',
  'SchemePicker.onChange': '(scheme: SchemeName) => void',
  'CommentItem.actions': 'RowAction[]',
  'GalleryPicker.items': 'Item[]',
  'MediaPicker.items': 'Item[]',
  'MediaPicker.onSelect': '(item: Item & { alt: string }) => void',
  'ListTable.rows': 'Row[]',
  'ListTable.rowKey': 'keyof Row & string',
  'Popover.children': 'ReactNode | ((close: () => void) => ReactNode)',
  'Popover.placement': 'Placement',
  'Tooltip.placement': 'Placement',
  'DropdownMenu.placement': 'Placement',
  'PublishBox.onVisibilityChange': "(visibility: 'public' | 'password' | 'private') => void",
  'TextInput.onChange': '(value: string, event: ChangeEvent<HTMLInputElement>) => void',
  'Textarea.onChange': '(value: string, event: ChangeEvent<HTMLTextAreaElement>) => void',
  'Select.onChange': '(value: string, event: ChangeEvent<HTMLSelectElement>) => void',
  'Checkbox.onChange': '(checked: boolean, event: ChangeEvent<HTMLInputElement>) => void',
};
const plain = /^(string|boolean|number|ReactNode|any|null|'[\w-]+'|[|()[\] ])+$/;
const callback = /^\((\w+: (string|number|boolean|null|any|File|'[\w-]+'|[|[\]])+(, )?)*\) => (void|string)$/;

function typeOf(component, prop) {
  const type = own[`${component}.${prop.name}`] ?? types[prop.type];
  if (type) return type;
  if (plain.test(prop.type) || callback.test(prop.type)) return prop.type.replace(/\s*\|\s*/g, ' | ');
  throw new Error(`Unknown type for ${component}.${prop.name}: ${prop.type}`);
}

// Attributes that TypeScript already knows from the element.
const native = ['className', 'children', 'style', 'ref', 'id', 'disabled', 'type'];
const elementOf = (name) => Object.keys(elements).find((tag) => elements[tag].split(' ').includes(name)) ?? 'div';

const index = readFileSync('src/index.js', 'utf8');
const exported = [...index.matchAll(/export \{([\s\S]*?)\}/g)].flatMap(([, names]) => names.split(',').map((n) => n.trim()).filter(Boolean));
const declared = new Set();
const components = readdirSync('src/components')
  .filter((file) => file.endsWith('.jsx'))
  .flatMap((file) => readComponents(readFileSync(`src/components/${file}`, 'utf8')))
  .filter(({ name }) => exported.includes(name))
  .map(({ name, text, props, accepted, open }) => {
    declared.add(name);
    const missing = accepted.filter((prop) => !native.includes(prop) && !props.some((p) => p.name === prop));
    if (missing.length) throw new Error(`Describe these props of ${name}: ${missing.join(', ')}`);
    const lines = props.map((prop) => {
      const initial = prop.initial ? ` Default: \`${prop.initial}\`.` : '';
      return `  /** ${prop.text.replace(/\.$/, '')}.${initial} */\n  ${prop.name}${prop.required ? '' : '?'}: ${typeOf(name, prop)};`;
    });
    if (!open) {
      for (const extra of ['className', 'children']) {
        if (accepted.includes(extra) && !props.some((p) => p.name === extra)) lines.push(`  ${extra}?: ${extra === 'children' ? 'ReactNode' : 'string'};`);
      }
    }
    const [parameter, argument] = generics[name] ?? [];
    const body = `{\n${lines.join('\n')}\n}`;
    const element = elementOf(name);
    const link = ['Button', 'AdminBarItem'].includes(name) ? " & Pick<ComponentProps<'a'>, 'target' | 'rel' | 'download'>" : '';
    return `export type ${name}Props${parameter ? `<${parameter}>` : ''} = ${open ? `Props<'${element}', ${body}>${link}` : body};
/** ${text} */
export function ${name}${parameter ? `<${parameter}>` : ''}(props: ${name}Props${argument ? `<${argument}>` : ''}): ReactElement;`;
  });

// Texts of a locale: strings, lists, groups and functions such as `(name) => ...`
function shape(value, indent = '  ') {
  if (typeof value === 'function') {
    const names = /^\(?([^)=]*)\)?\s*=>/.exec(value.toString())[1].split(',').map((n) => n.trim());
    return `(${names.map((n) => `${n}: ${['n', 'value', 'max', 'width', 'height'].includes(n) ? 'number' : 'string'}`).join(', ')}) => string`;
  }
  if (Array.isArray(value)) return 'string[]';
  if (typeof value !== 'object') return 'string';
  return `{\n${Object.entries(value).map(([k, v]) => `${indent}  ${k}: ${shape(v, `${indent}  `)};`).join('\n')}\n${indent}}`;
}
const locale = Object.entries(en)
  .map(([key, value]) => `  ${key}: ${key === 'dir' ? "'ltr' | 'rtl'" : shape(value)};`)
  .join('\n');

const header = `// Generated by scripts/build-types.js
import type { ChangeEvent, ComponentProps, JSX, MouseEvent, ReactElement, ReactNode, Ref } from 'react';

type Props<Tag extends keyof JSX.IntrinsicElements, Own> = Omit<ComponentProps<Tag>, keyof Own> & Own;
type Partially<T> = { [K in keyof T]?: T[K] extends (...args: any[]) => any ? T[K] : T[K] extends any[] ? T[K] : T[K] extends object ? Partially<T[K]> : T[K] };

export type KnownIconName =
${Object.keys(icons).map((name) => `  | '${name}'`).join('\n')};
/** A Dashicons name without the prefix. */
export type IconName = KnownIconName | (string & {});
export type SchemeName = ${Object.keys(en.schemes).map((name) => `'${name}'`).join(' | ')};
export type Placement = \`\${'top' | 'bottom' | 'left' | 'right'}\${'' | '-start' | '-end'}\`;
export type Choice = { value: string; label: string; disabled?: boolean };
export type Separator = { type: 'separator' };
export type AdminMenuItem = {
  type?: undefined;
  id: string;
  label: string;
  icon?: IconName;
  /** Number in the red bubble */
  count?: number;
  children?: { id: string; label: string; count?: number }[];
};
export type AdminMenuEntry = AdminMenuItem | Separator;
export type MenuItem = {
  type?: undefined;
  id?: string;
  label: ReactNode;
  onSelect?: () => void;
  icon?: IconName;
  danger?: boolean;
  /** Turns the entry into a checkbox */
  checked?: boolean;
  disabled?: boolean;
  shortcut?: string;
};
export type MenuEntry = MenuItem | Separator;
export type RowAction = { label: string; onClick?: (event: MouseEvent<HTMLElement>) => void; href?: string; danger?: boolean };
export type Sort = { key: string; dir: 'asc' | 'desc' };
export type Column<Row> = {
  /** Property of the row, or any unique name together with \`render\` */
  key: string;
  label: string;
  render?: (row: Row) => ReactNode;
  sortable?: boolean;
  sortValue?: (row: Row) => string | number | null | undefined;
  width?: string | number;
  align?: 'start' | 'center' | 'end';
};
export type MediaItem = { id: string | number; src: string; alt?: string; title?: string };
export type SortableItem = { id: string | number; label: string; type?: string; depth?: number };
export type TreeNode = { id: string; label: string; icon?: IconName; children?: TreeNode[] };
export type Command = { id: string; label: string; icon?: IconName; group?: string; hint?: string; onSelect: () => void };
export type Attachment = MediaItem & {
  caption?: string;
  description?: string;
  /** MIME type */
  type?: string;
  /** Bytes */
  size?: number;
  width?: number;
  height?: number;
  date?: string;
};
/** Ids per column, folded ids and hidden ids. */
export type BoardLayout = { columns: string[][]; closed?: string[]; hidden?: string[] };
export type Revision = { id: string | number; date: string; author: string; avatar?: string; autosave?: boolean };
/** Your own settings are kept next to \`id\` and \`type\`; \`title\` is shown in the closed widget. */
export type Widget = { id: string; type: string; title?: string; [setting: string]: any };
export type AutosaveState = {
  status: 'idle' | 'waiting' | 'saving' | 'saved' | 'failed';
  savedAt: Date | null;
};
export type ClassicEditorHandle = { focus(): void; insertHTML(html: string): void };

export type Locale = {
${locale}
};
export type PartialLocale = Partially<Locale>;
export const locales: { en: Locale; tr: Locale };
/** Builds a complete locale from a partial one; missing keys stay English. */
export function defineLocale(partial: PartialLocale): Locale;

export type ToastOptions = {
  type?: 'success' | 'warning' | 'error';
  action?: { label: string; onClick: () => void };
  /** Milliseconds; 0 keeps the message until it is closed */
  duration?: number;
};
export type ConfirmOptions = { title?: string; text?: ReactNode; confirmLabel?: string; cancelLabel?: string; danger?: boolean };
/** The active locale: every visible string plus \`code\` and \`dir\`. */
export function useStrings(): Locale;
export function useToast(): (text: ReactNode, options?: ToastOptions) => number;
/** Resolves to true or false. */
export function useConfirm(): (options: ConfirmOptions) => Promise<boolean>;

export const iconNames: KnownIconName[];
export const schemes: Record<SchemeName, string[]>;
/** URL-safe slug. */
export function slugify(text: string, locale?: string): string;
export function formatDate(date: string | number | Date, locale?: string, options?: Intl.DateTimeFormatOptions): string;
/** Saves a value while people work and tries again after a failure. Call \`reset(value)\` after a manual save. */
export function useAutosave<Value>(
  value: Value,
  save: (value: Value) => unknown,
  options?: { delay?: number; maxWait?: number; enabled?: boolean },
): AutosaveState & { flush: () => Promise<boolean>; reset: (value: Value) => void };
/** HTML of a gallery for \`insertHTML()\` of the editor. */
export function galleryHTML(items: { src: string; alt?: string; caption?: string }[], columns?: number): string;
/** Splits post HTML at "Read more" and at page breaks. \`teaser\` is null without a "Read more" line. */
export function splitContent(html: string): { teaser: string | null; pages: string[] };
/** Cleans post HTML with an allow list. Returns '' on the server. */
export function sanitizeHTML(value: string | null | undefined): string;
`;
for (const [, name] of header.matchAll(/export (?:const|function) (\w+)/g)) declared.add(name);
const forgotten = exported.filter((name) => !declared.has(name));
if (forgotten.length) throw new Error(`Exports without types: ${forgotten.join(', ')}`);

const output = `${header}\n${components.join('\n\n')}\n`;
writeFileSync('dist/classic-admin.d.ts', output);
writeFileSync('dist/classic-admin.d.cts', output);
writeFileSync('dist/style.d.ts', 'export {};\n');
console.log(`types for ${components.length} components`);
