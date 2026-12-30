import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  AttachmentDetails,
  BoxBoard,
  CodeEditor,
  Customizer,
  galleryHTML,
  ListTable,
  PublishBox,
  QuickEdit,
  RevisionCompare,
  sanitizeHTML,
  SiteHealth,
  splitContent,
  TextInput,
  Tour,
  useAutosave,
  WidgetAreas,
} from '../src/index.js';
import { arrange } from '../src/components/BoxBoard.jsx';
import { dragCrop, fitRatio, roundCrop } from '../src/lib/crop.js';
import { contentLines, diffLists, diffRows } from '../src/lib/diff.js';
import { highlight, languages } from '../src/lib/highlight.js';
import { moveBetween, stepBetween } from '../src/lib/lanes.js';

const press = (name) => fireEvent.click(screen.getByRole('button', { name, hidden: true }));

describe('lanes', () => {
  const lanes = { a: [1, 2, 3], b: [] };
  it('moves inside a list, to another list, and adds new entries', () => {
    expect(moveBetween(lanes, { lane: 'a', index: 0 }, { lane: 'a', index: 3 }).a).toEqual([2, 3, 1]);
    expect(moveBetween(lanes, { lane: 'a', index: 2 }, { lane: 'a', index: 0 }).a).toEqual([3, 1, 2]);
    expect(moveBetween(lanes, { lane: 'a', index: 1 }, { lane: 'b', index: 0 })).toEqual({ a: [1, 3], b: [2] });
    expect(moveBetween(lanes, { item: 9 }, { lane: 'b', index: 0 }).b).toEqual([9]);
    expect(lanes.a).toEqual([1, 2, 3]);
  });
  it('steps to the neighboring list at the ends', () => {
    expect(stepBetween(lanes, ['a', 'b'], { lane: 'a', index: 2 }, 1)).toEqual({ lane: 'b', index: 0 });
    expect(stepBetween(lanes, ['a', 'b'], { lane: 'a', index: 0 }, -1)).toBeNull();
  });
});

describe('diff', () => {
  it('rebuilds both texts from the result', () => {
    const a = [...'kitten sitting'];
    const b = [...'sitting kittens'];
    const parts = diffLists(a, b);
    expect(parts.filter((p) => p.type !== 'added').map((p) => p.value)).toEqual(a);
    expect(parts.filter((p) => p.type !== 'removed').map((p) => p.value)).toEqual(b);
  });
  it('marks only the changed words of a paragraph', () => {
    const [row, same] = diffRows('<p>One two</p><p>x</p>', '<p>One three</p><p>x</p>');
    expect(row.before.find((p) => p.changed).text).toBe('two');
    expect(row.after.find((p) => p.changed).text).toBe('three');
    expect(same.type).toBe('same');
    expect(contentLines('<ul><li>a</li><li>b</li></ul>')).toHaveLength(4);
  });
});

describe('crop', () => {
  const bounds = { width: 400, height: 200 };
  it('never leaves the picture', () => {
    expect(dragCrop({ x: 10, y: 10, width: 50, height: 50 }, 'move', 999, -999, bounds)).toEqual({ x: 350, y: 0, width: 50, height: 50 });
    expect(dragCrop({ x: 10, y: 10, width: 50, height: 50 }, 'se', 999, 999, bounds)).toEqual({ x: 10, y: 10, width: 390, height: 190 });
    expect(dragCrop({ x: 10, y: 10, width: 50, height: 50 }, 'w', 999, 0, bounds).width).toBe(10);
  });
  it.each(['nw', 'ne', 'sw', 'se'])('keeps the ratio while dragging %s', (corner) => {
    for (const by of [-300, -20, 35, 300]) {
      const next = dragCrop({ x: 150, y: 80, width: 60, height: 40 }, corner, by, by / 2, bounds, 1.5);
      expect(next.width / next.height).toBeCloseTo(1.5);
      expect(next.x).toBeGreaterThanOrEqual(-1e-9);
      expect(next.y).toBeGreaterThanOrEqual(-1e-9);
      expect(next.x + next.width).toBeLessThanOrEqual(400 + 1e-9);
      expect(next.y + next.height).toBeLessThanOrEqual(200 + 1e-9);
    }
  });
  it('fits a ratio and returns whole pixels', () => {
    expect(fitRatio(400, 200, 1)).toEqual({ x: 100, y: 0, width: 200, height: 200 });
    expect(roundCrop({ x: 399.8, y: 0.2, width: 9, height: 9 }, bounds)).toEqual({ x: 399, y: 0, width: 1, height: 9 });
  });
});

describe('content helpers', () => {
  it('galleries survive the sanitizer and escape their texts', () => {
    const html = galleryHTML([{ src: 'a.jpg', alt: '"x"', caption: '<b>c</b>' }], 2);
    expect(html).toContain('alt="&quot;x&quot;"');
    expect(html).toContain('&lt;b&gt;c&lt;/b&gt;');
    expect(sanitizeHTML(html)).toContain('class="cl-gallery cl-gallery-2"');
  });
  it('splits posts at "Read more" and page breaks', () => {
    const html = '<p>a</p><hr class="cl-more"><p>b</p><p><hr class="cl-page-break"></p><p>c</p><hr>';
    const { teaser, pages } = splitContent(html);
    expect(teaser).toBe('<p>a</p>');
    expect(pages).toHaveLength(2);
    expect(pages[1]).toContain('<p>c</p><hr>');
    expect(splitContent('<blockquote>a<hr class="cl-more">b</blockquote>c')).toEqual({ teaser: '<blockquote>a</blockquote>', pages: ['<blockquote>a</blockquote><blockquote>b</blockquote>c'] });
    expect(splitContent('<p>a</p>')).toEqual({ teaser: null, pages: ['<p>a</p>'] });
  });
  it('coloring never changes the code', () => {
    const code = '<?php echo "a"; ?><style>.a { color: red }</style>\n<a href=\'x\'>`${1}` /* "</a> <!-- ';
    for (const language of languages) expect(highlight(code, language).map((p) => p.text).join('')).toBe(code);
  });
});

describe('ListTable editing', () => {
  const rows = [{ id: 1, title: 'A' }, { id: 2, title: 'B' }];
  const columns = [{ key: 'title', label: 'Title' }];
  it('opens one row, saves on Enter and closes on Escape', () => {
    const onSave = vi.fn();
    render(
      <ListTable
        rows={rows}
        columns={columns}
        rowActions={() => [{ label: 'Edit' }]}
        quickEdit={(row, close) => (
          <QuickEdit onSave={() => (onSave(row.id), close())} onCancel={close}>
            <TextInput aria-label="Name" defaultValue={row.title} />
          </QuickEdit>
        )}
      />,
    );
    fireEvent.click(screen.getAllByText('Quick Edit')[1]);
    expect(document.activeElement).toBe(screen.getByLabelText('Name'));
    expect(screen.getByLabelText('Name').value).toBe('B');
    fireEvent.keyDown(screen.getByLabelText('Name'), { key: 'Escape' });
    expect(screen.queryByLabelText('Name')).toBeNull();
    fireEvent.click(screen.getAllByText('Quick Edit')[0]);
    fireEvent.submit(screen.getByLabelText('Name').closest('form'));
    expect(onSave).toHaveBeenCalledExactlyOnceWith(1);
  });
  it('bulk edit receives the checked rows', () => {
    render(<ListTable rows={rows} columns={columns} bulkEdit={(list, close) => <QuickEdit onSave={close} onCancel={close}>{list.map((r) => r.title).join('+')}</QuickEdit>} />);
    fireEvent.click(screen.getByLabelText('Select all'));
    fireEvent.change(screen.getByLabelText('Bulk actions'), { target: { value: 'cl-bulk-edit' } });
    press('Apply');
    expect(screen.getByText('A+B')).toBeTruthy();
    press('Cancel');
    expect(screen.queryByText('A+B')).toBeNull();
    expect(screen.getByLabelText('Select all').checked).toBe(false);
  });
});

describe('BoxBoard', () => {
  const boxes = ['a', 'b', 'c'].map((id) => ({ id, title: id.toUpperCase(), content: `text ${id}` }));
  it('repairs old layouts', () => {
    expect(arrange(boxes, { columns: [['gone', 'c', 'c'], ['a'], ['b']] }, 2).columns).toEqual([['c'], ['a', 'b']]);
    expect(arrange(boxes, undefined, 2).columns).toEqual([['a', 'c'], ['b']]);
  });
  it('moves past hidden boxes and folds', () => {
    let layout;
    function Board() {
      const [value, setValue] = useState({ columns: [['a', 'b', 'c'], []], hidden: ['b'] });
      layout = value;
      return <BoxBoard boxes={boxes} layout={value} onChange={setValue} />;
    }
    render(<Board />);
    press('Move down: A');
    expect(layout.columns).toEqual([['b', 'c', 'a'], []]);
    press('Move down: A');
    expect(layout.columns).toEqual([['b', 'c'], ['a']]);
    expect(screen.getByRole('button', { name: 'Move up: C' }).disabled).toBe(true);
    press('C');
    expect(layout.closed).toEqual(['c']);
  });
});

it('WidgetAreas adds, edits, moves and deletes', () => {
  let areas;
  function Screen() {
    const [value, setValue] = useState({ elsewhere: [{ id: 'x', type: 'text' }] });
    areas = value;
    return (
      <WidgetAreas
        available={[{ type: 'text', title: 'Text' }]}
        areas={[{ id: 'side', title: 'Sidebar' }, { id: 'foot', title: 'Footer' }]}
        value={value}
        onChange={setValue}
        renderSettings={(widget, update) => <TextInput aria-label="Heading" value={widget.title ?? ''} onChange={(title) => update({ title })} />}
      />
    );
  }
  render(<Screen />);
  press('Add to: Text');
  fireEvent.click(screen.getByRole('menuitem', { name: 'Sidebar', hidden: true }));
  fireEvent.change(screen.getByLabelText('Heading'), { target: { value: 'Hello' } });
  expect(areas.side[0]).toMatchObject({ type: 'text', title: 'Hello' });
  press('Move down: Text');
  expect([areas.side.length, areas.foot.length]).toEqual([0, 1]);
  press('Delete');
  expect(areas).toMatchObject({ side: [], foot: [], elsewhere: [{ id: 'x' }] });
});

describe('RevisionCompare', () => {
  const revisions = [
    { id: 1, date: '2026-12-01T10:00:00Z', author: 'Ada', title: 'One', content: '<p>a</p>' },
    { id: 2, date: '2026-12-02T10:00:00Z', author: 'Ada', title: 'Two', content: '<p>a</p>' },
    { id: 3, date: '2026-12-03T10:00:00Z', author: 'Ege', title: 'Two', content: '<p>b</p>' },
  ];
  it('steps through versions and restores an older one', async () => {
    const onRestore = vi.fn();
    render(<RevisionCompare revisions={revisions} onRestore={onRestore} />);
    expect(screen.queryByText('Title')).toBeNull();
    expect(screen.getByRole('button', { name: 'Restore This Revision' }).disabled).toBe(true);
    press('Previous');
    expect(screen.getByText('Title')).toBeTruthy();
    await act(async () => press('Restore This Revision'));
    expect(onRestore).toHaveBeenCalledWith(revisions[1]);
  });
  it('compares any two', () => {
    render(<RevisionCompare revisions={revisions} />);
    fireEvent.click(screen.getByLabelText('Compare any two revisions'));
    fireEvent.change(screen.getByLabelText('Removed'), { target: { value: '2' } });
    expect(screen.getByText('These versions are the same.')).toBeTruthy();
  });
});

describe('useAutosave', () => {
  afterEach(() => vi.useRealTimers());
  function Draft({ value, save }) {
    const { status } = useAutosave(value, save, { delay: 1000 });
    return <output>{status}</output>;
  }
  const wait = (ms) => act(() => vi.advanceTimersByTimeAsync(ms));
  it('waits for a pause, saves the last text, and retries a failure', async () => {
    vi.useFakeTimers();
    const save = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValue();
    const { rerender } = render(<Draft value="a" save={save} />);
    await wait(5000);
    expect(save).not.toHaveBeenCalled();
    rerender(<Draft value="ab" save={save} />);
    await wait(600);
    rerender(<Draft value="abc" save={save} />);
    await wait(600);
    expect(save).not.toHaveBeenCalled();
    await wait(400);
    expect(save).toHaveBeenLastCalledWith('abc');
    expect(screen.getByRole('status').textContent).toBe('failed');
    await wait(2000);
    expect(save).toHaveBeenCalledTimes(2);
    expect(screen.getByRole('status').textContent).toBe('saved');
  });
  it('does not lose a change made while saving', async () => {
    vi.useFakeTimers();
    const save = vi.fn(() => new Promise((resolve) => setTimeout(resolve, 3000)));
    const { rerender } = render(<Draft value="a" save={save} />);
    rerender(<Draft value="b" save={save} />);
    await wait(1500);
    rerender(<Draft value="c" save={save} />);
    await wait(9000);
    expect(save.mock.calls.map(([value]) => value)).toEqual(['b', 'c']);
    expect(screen.getByRole('status').textContent).toBe('saved');
  });
});

it('Customizer opens a section and returns to it', () => {
  render(<Customizer title="Site" sections={[{ id: 'a', title: 'Colors', content: 'pick' }]} preview="page" onPublish={() => {}} onClose={() => {}} />);
  press('Colors');
  expect(screen.getByText('pick')).toBeTruthy();
  press('Back');
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Colors' }));
  expect(screen.getByRole('button', { name: 'Published' }).disabled).toBe(true);
});

it('SiteHealth is only good without critical results', () => {
  const check = (id, state) => ({ id, title: id, state, description: '' });
  const { rerender } = render(<SiteHealth checks={['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i'].map((id) => check(id, 'good')).concat(check('z', 'critical'))} />);
  expect(screen.getByText('Should be improved')).toBeTruthy();
  rerender(<SiteHealth checks={[check('a', 'good')]} />);
  expect(screen.getByText('Good')).toBeTruthy();
});

it('AttachmentDetails saves fields and moves with the arrow keys', () => {
  const onChange = vi.fn();
  const onNext = vi.fn();
  render(<AttachmentDetails item={{ id: 1, src: 'a.jpg', alt: '' }} onClose={() => {}} onChange={onChange} onNext={onNext} />);
  fireEvent.change(screen.getByLabelText('Alternative Text'), { target: { value: 'x' } });
  expect(onChange).toHaveBeenCalledWith({ alt: 'x' });
  fireEvent.keyDown(screen.getByLabelText('Alternative Text'), { key: 'ArrowRight' });
  expect(onNext).not.toHaveBeenCalled();
  fireEvent.keyDown(screen.getByRole('dialog'), { key: 'ArrowRight' });
  expect(onNext).toHaveBeenCalledOnce();
});

it('CodeEditor indents, and Escape then Tab leaves the field', () => {
  const { container } = render(<CodeEditor defaultValue={'  a'} language="js" />);
  const area = container.querySelector('textarea');
  area.setSelectionRange(3, 3);
  fireEvent.keyDown(area, { key: 'Enter' });
  expect(area.value).toBe('  a\n  ');
  expect(fireEvent.keyDown(area, { key: 'Tab' })).toBe(false);
  expect(area.value).toBe('  a\n    ');
  fireEvent.keyDown(area, { key: 'Escape' });
  expect(fireEvent.keyDown(area, { key: 'Tab' })).toBe(true);
});

it('PublishBox never says "Published on: immediately"', () => {
  const { container } = render(<PublishBox status="published" onSave={() => {}} />);
  expect(within(container).queryByText(/immediately/)).toBeNull();
});

it('Tour skips steps without a target', () => {
  Element.prototype.scrollIntoView ??= () => {};
  Element.prototype.getClientRects = () => [{}];
  const onClose = vi.fn();
  render(
    <>
      <i id="b" />
      <Tour open onClose={onClose} steps={[{ target: '#a', title: 'First', content: '' }, { target: '#b', title: 'Second', content: '' }]} />
    </>,
  );
  expect(screen.getByText('Second')).toBeTruthy();
  press('Done');
  expect(onClose).toHaveBeenCalledWith(true);
});
