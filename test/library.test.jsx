import { readFileSync } from 'node:fs';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import * as library from '../src/index.js';
import {
  Button,
  Combobox,
  ClassicEditor,
  defineLocale,
  Field,
  ClassicProvider,
  ListTable,
  locales,
  LoginScreen,
  NumberInput,
  PublishBox,
  sanitizeHTML,
  schemes,
  slugify,
  SortableList,
  Tabs,
  TagInput,
  TextInput,
  useConfirm,
} from '../src/index.js';

const paths = (value, prefix = '') =>
  Object.entries(value).flatMap(([key, v]) =>
    v && typeof v === 'object' && !Array.isArray(v) ? paths(v, `${prefix}${key}.`) : `${prefix}${key}`,
  );

describe('locales', () => {
  it('Turkish translates every English key and adds none', () => {
    expect(paths(locales.tr).sort()).toEqual(paths(locales.en).sort());
  });

  it('every text has the same type and arity in both languages', () => {
    const read = (pack, path) => path.split('.').reduce((o, k) => o[k], pack);
    for (const path of paths(locales.en)) {
      const [en, tr] = [read(locales.en, path), read(locales.tr, path)];
      expect(typeof tr, path).toBe(typeof en);
      expect(tr.length > 0, path).toBe(en.length > 0);
    }
  });

  it('English is the default, `locale` switches and region codes work', () => {
    const props = { status: 'draft', onSave: () => {} };
    const { rerender } = render(<PublishBox {...props} />);
    expect(screen.getByText('Save Draft')).toBeTruthy();
    rerender(<ClassicProvider><PublishBox {...props} /></ClassicProvider>);
    expect(screen.getByText('Save Draft')).toBeTruthy();
    rerender(<ClassicProvider locale="tr-TR"><PublishBox {...props} /></ClassicProvider>);
    expect(screen.getByText('Taslağı kaydet')).toBeTruthy();
  });

  it('partial locales fall back to English, single strings can be overridden', () => {
    const de = defineLocale({ code: 'de', publish: 'Veröffentlichen', statuses: { draft: 'Entwurf' } });
    expect(de.statuses.published).toBe('Published');
    render(
      <ClassicProvider locale={de} strings={{ saveDraft: 'Merken' }}>
        <PublishBox status="draft" onSave={() => {}} />
      </ClassicProvider>,
    );
    expect(screen.getByText('Entwurf')).toBeTruthy();
    expect(screen.getByText('Merken')).toBeTruthy();
  });

  it('every scheme has a name and, except the default, a stylesheet block', () => {
    const css = readFileSync('src/styles/tokens.css', 'utf8');
    for (const name of Object.keys(schemes)) {
      expect(locales.en.schemes[name] && locales.tr.schemes[name]).toBeTruthy();
      if (name !== 'default') expect(css).toContain(`[data-scheme='${name}']`);
    }
  });
});

describe('text helpers', () => {
  it('makes slugs from Turkish titles', () => {
    expect(slugify('Iğdır’da ŞENLİK & Çay', 'tr')).toBe('igdirda-senlik-cay');
  });

  it('removes scripts, handlers, script links and unsafe styles', () => {
    expect(sanitizeHTML('<p onclick="x()" style="color: red; background: url(x)">a<script>1</script></p>')).toBe('<p style="color: red">a</p>');
    expect(sanitizeHTML('<a href="javascript:alert(1)">a</a>')).toBe('<a>a</a>');
    expect(sanitizeHTML('<a href="/x" target="_blank">a</a>')).toContain('rel="noopener"');
  });
});

describe('forms', () => {
  it('Field links label, help and error to the control', () => {
    render(<Field label="Domain" help="Letters only" error="No spaces" required><TextInput /></Field>);
    const input = screen.getByLabelText(/Domain/);
    const described = input.getAttribute('aria-describedby').split(' ').map((id) => document.getElementById(id).textContent.trim());
    expect(described).toEqual(['Letters only', 'No spaces']);
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.required).toBe(true);
  });

  it('NumberInput clamps, steps without float noise and accepts a comma', () => {
    const onChange = vi.fn();
    render(<NumberInput aria-label="n" defaultValue={0.2} step={0.1} min={0} max={1} onChange={onChange} />);
    const input = screen.getByLabelText('n');
    fireEvent.keyDown(input, { key: 'ArrowUp' });
    expect(onChange).toHaveBeenLastCalledWith(0.3);
    fireEvent.change(input, { target: { value: '0,7' } });
    fireEvent.blur(input);
    expect(onChange).toHaveBeenLastCalledWith(0.7);
    fireEvent.change(input, { target: { value: '99' } });
    fireEvent.blur(input);
    expect(onChange).toHaveBeenLastCalledWith(1);
  });

  it('TagInput splits on commas and ignores duplicates', () => {
    const onChange = vi.fn();
    render(<TagInput defaultValue={['a']} onChange={onChange} />);
    const input = screen.getByLabelText('Tags');
    fireEvent.change(input, { target: { value: 'b, a ,, c' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(onChange).toHaveBeenLastCalledWith(['a', 'b', 'c']);
    fireEvent.click(screen.getByLabelText('Remove b'));
    expect(onChange).toHaveBeenLastCalledWith(['a', 'c']);
  });

  it('Combobox finds accented options from plain letters', () => {
    const onChange = vi.fn();
    render(<Combobox aria-label="City" options={['Ankara', 'Şanlıurfa']} onChange={onChange} />);
    const input = screen.getByLabelText('City');
    fireEvent.change(input, { target: { value: 'sanli' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(onChange).toHaveBeenLastCalledWith('Şanlıurfa');
  });
});

describe('ListTable', () => {
  const rows = [
    { id: 1, title: 'Zeytin', n: 2 },
    { id: 2, title: 'Çeşme', n: 10 },
    { id: 3, title: 'Datça', n: 1 },
    { id: 4, title: 'Cunda', n: null },
  ];
  const columns = [
    { key: 'title', label: 'Title', sortable: true },
    { key: 'n', label: 'Count', sortable: true },
  ];
  const titles = () => screen.getAllByRole('row').slice(1).map((row) => within(row).getAllByRole('cell')[0].firstChild.textContent);

  it('sorts by the rules of the active language and keeps empty values last', () => {
    render(<ClassicProvider locale="tr"><ListTable rows={rows} columns={columns} /></ClassicProvider>);
    fireEvent.click(screen.getByRole('button', { name: 'Title' }));
    expect(titles()).toEqual(['Cunda', 'Çeşme', 'Datça', 'Zeytin']);
    fireEvent.click(screen.getByRole('button', { name: 'Count' }));
    expect(titles().at(-1)).toBe('Cunda');
    fireEvent.click(screen.getByRole('button', { name: 'Count' }));
    expect(titles()).toEqual(['Çeşme', 'Zeytin', 'Datça', 'Cunda']);
  });

  it('bulk actions only receive rows that are still visible', () => {
    const onBulkAction = vi.fn();
    const bulkActions = [{ value: 'trash', label: 'Trash' }];
    const { rerender } = render(<ListTable {...{ rows, columns, bulkActions, onBulkAction }} />);
    fireEvent.click(screen.getByLabelText('Select all'));
    rerender(<ListTable {...{ columns, bulkActions, onBulkAction }} rows={rows.slice(0, 2)} />);
    fireEvent.change(screen.getByLabelText('Bulk actions'), { target: { value: 'trash' } });
    fireEvent.click(screen.getByRole('button', { name: 'Apply' }));
    expect(onBulkAction).toHaveBeenCalledWith('trash', [1, 2]);
  });

  it('stays on a valid page when rows disappear', () => {
    const { rerender } = render(<ListTable rows={rows} columns={columns} pageSize={2} />);
    fireEvent.click(screen.getByLabelText('Next page'));
    expect(titles()).toEqual(['Datça', 'Cunda']);
    rerender(<ListTable rows={rows.slice(0, 2)} columns={columns} pageSize={2} />);
    expect(titles()).toEqual(['Zeytin', 'Çeşme']);
  });
});

describe('SortableList', () => {
  function Menu({ initial, log }) {
    const [items, setItems] = useState(initial);
    log.current = items;
    return <SortableList items={items} onChange={setItems} maxDepth={2} />;
  }
  const shape = (items) => items.map((i) => `${'-'.repeat(i.depth ?? 0)}${i.id}`).join(' ');
  const items = [{ id: 'a' }, { id: 'b' }, { id: 'c', depth: 1 }, { id: 'd' }].map((i) => ({ ...i, label: i.id }));

  it('moves children together with their parent', () => {
    const log = {};
    render(<Menu initial={items} log={log} />);
    fireEvent.click(screen.getByLabelText('Move up: b'));
    expect(shape(log.current)).toBe('b -c a d');
    fireEvent.click(screen.getByLabelText('Move down: b'));
    expect(shape(log.current)).toBe('a b -c d');
    fireEvent.click(screen.getByLabelText('Move up: d'));
    expect(shape(log.current)).toBe('a d b -c');
  });

  it('never leaves an item without a parent', () => {
    const log = {};
    render(<Menu initial={items} log={log} />);
    fireEvent.click(screen.getByLabelText('Nest under previous item: b'));
    expect(shape(log.current)).toBe('a -b --c d');
    fireEvent.click(screen.getByLabelText('Move out one level: b'));
    expect(shape(log.current)).toBe('a b -c d');
  });
});

describe('behavior', () => {
  it('Tabs move with the arrow keys and skip disabled tabs', () => {
    render(<Tabs tabs={[{ id: 'a', label: 'A', content: 'one' }, { id: 'b', label: 'B', disabled: true }, { id: 'c', label: 'C', content: 'three' }]} />);
    fireEvent.keyDown(screen.getByRole('tab', { name: 'A' }), { key: 'ArrowRight' });
    expect(screen.getByRole('tabpanel').textContent).toBe('three');
    expect(document.activeElement.textContent).toBe('C');
  });

  it('useConfirm resolves with the answer', async () => {
    const answers = [];
    function Ask() {
      const confirm = useConfirm();
      return <Button onClick={async () => answers.push(await confirm({ title: 'Sure?', confirmLabel: 'Yes' }))}>Ask</Button>;
    }
    render(<ClassicProvider><Ask /></ClassicProvider>);
    fireEvent.click(screen.getByText('Ask'));
    await act(async () => fireEvent.click(screen.getByText('Yes')));
    fireEvent.click(screen.getByText('Ask'));
    await act(async () => fireEvent.click(screen.getByText('Cancel')));
    expect(answers).toEqual([true, false]);
  });

  it('ClassicEditor never shows or returns unsafe HTML', () => {
    const onChange = vi.fn();
    const { container } = render(<ClassicEditor defaultValue="<p>a</p><img src=x onerror=1>" onChange={onChange} />);
    expect(container.querySelector('.cl-editor-area').innerHTML).toBe('<p>a</p><img src="x">');
    fireEvent.click(screen.getByRole('button', { name: 'Text' }));
    fireEvent.change(screen.getByLabelText('HTML content'), { target: { value: '<p>b</p><script>1</script>' } });
    expect(onChange).toHaveBeenLastCalledWith('<p>b</p>');
    fireEvent.click(screen.getByRole('button', { name: 'Visual' }));
    expect(container.querySelector('.cl-editor-area').innerHTML).toBe('<p>b</p>');
  });
});

describe('LoginScreen', () => {
  const fill = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
  const press = (name) => act(async () => fireEvent.click(screen.getByRole('button', { name })));

  it('asks for missing fields first, then shows the error and clears the password', async () => {
    const onLogin = vi.fn(async () => 'Wrong password.');
    render(<LoginScreen siteName="Site" onLogin={onLogin} />);
    await press('Log In');
    expect(screen.getByText('Enter your username or email address.')).toBeTruthy();
    fill('Username or Email Address', ' ada ');
    await press('Log In');
    expect(screen.getByText('Enter your password.')).toBeTruthy();
    expect(onLogin).not.toHaveBeenCalled();
    fill('Password', ' pass word ');
    fireEvent.click(screen.getByLabelText('Remember Me'));
    await press('Log In');
    expect(onLogin).toHaveBeenCalledWith({ username: 'ada', password: ' pass word ', remember: true });
    expect(screen.getByText('Wrong password.')).toBeTruthy();
    expect(screen.getByLabelText('Password').value).toBe('');
    expect(document.activeElement).toBe(screen.getByLabelText('Password'));
  });

  it('hides technical errors', async () => {
    render(<LoginScreen siteName="Site" defaultUsername="ada" onLogin={() => Promise.reject(new Error('ECONNREFUSED'))} />);
    fill('Password', 'x');
    await press('Log In');
    expect(screen.queryByText(/ECONN/)).toBeNull();
    expect(screen.getByText(/Something went wrong/)).toBeTruthy();
  });

  it('sends the reset request and returns to the login form', async () => {
    const onForgotPassword = vi.fn();
    render(<LoginScreen siteName="Site" onLogin={() => {}} onForgotPassword={onForgotPassword} />);
    await press('Lost your password?');
    expect(screen.queryByLabelText('Password')).toBeNull();
    fill('Username or Email Address', 'ada');
    await press('Get New Password');
    expect(onForgotPassword).toHaveBeenCalledWith({ username: 'ada' });
    expect(screen.getByText(/reset link is on its way/)).toBeTruthy();
    expect(screen.getByLabelText('Password')).toBeTruthy();
  });
});

it('exports only things that exist', () => {
  for (const [name, value] of Object.entries(library)) expect(value, name).toBeDefined();
});
