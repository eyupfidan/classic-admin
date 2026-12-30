/** Longest common subsequence of two lists: `[{ type: 'same' | 'removed' | 'added', value }]`. */
export function diffLists(a, b) {
  let start = 0;
  while (start < a.length && start < b.length && a[start] === b[start]) start += 1;
  let end = 0;
  while (end < a.length - start && end < b.length - start && a[a.length - 1 - end] === b[b.length - 1 - end]) end += 1;
  const x = a.slice(start, a.length - end);
  const y = b.slice(start, b.length - end);
  const same = (list) => list.map((value) => ({ type: 'same', value }));
  const middle = [];
  if (x.length * y.length > 4_000_000) {
    // Two long and entirely different texts: comparing every pair would freeze the page.
    middle.push(...x.map((value) => ({ type: 'removed', value })), ...y.map((value) => ({ type: 'added', value })));
  } else {
    const width = y.length + 1;
    const length = new Uint32Array((x.length + 1) * width);
    for (let i = x.length - 1; i >= 0; i -= 1) {
      for (let j = y.length - 1; j >= 0; j -= 1) {
        length[i * width + j] =
          x[i] === y[j] ? length[(i + 1) * width + j + 1] + 1 : Math.max(length[(i + 1) * width + j], length[i * width + j + 1]);
      }
    }
    let i = 0;
    let j = 0;
    while (i < x.length || j < y.length) {
      if (i < x.length && j < y.length && x[i] === y[j]) {
        middle.push({ type: 'same', value: x[i] });
        i += 1;
        j += 1;
      } else if (j >= y.length || (i < x.length && length[(i + 1) * width + j] >= length[i * width + j + 1])) {
        middle.push({ type: 'removed', value: x[i] });
        i += 1;
      } else {
        middle.push({ type: 'added', value: y[j] });
        j += 1;
      }
    }
  }
  return [...same(a.slice(0, start)), ...middle, ...same(end ? a.slice(-end) : [])];
}

const words = (text) => text.match(/[\p{L}\p{N}]+|\s+|[^\p{L}\p{N}\s]/gu) ?? [];

/** The changed words of a line, for each side: `[{ text, changed }]`. */
function diffWords(before, after) {
  const parts = diffLists(words(before), words(after));
  const side = (skip) =>
    parts.reduce((list, { type, value }) => {
      if (type === skip) return list;
      const changed = type !== 'same';
      const last = list.at(-1);
      if (last?.changed === changed) last.text += value;
      else list.push({ text: value, changed });
      return list;
    }, []);
  return [side('added'), side('removed')];
}

/** One paragraph per line, so a change in a paragraph does not mark the whole post. */
export const contentLines = (html) =>
  String(html ?? '')
    .replace(/(<\/(?:p|h[1-6]|li|ul|ol|blockquote|pre|figure|table|tr)>|<br\s*\/?>|<(?:ul|ol|blockquote|table)[^>]*>)\n*/gi, '$1\n')
    .split('\n')
    .map((line) => line.trimEnd())
    .filter(Boolean);

/** Rows for a two-column view: `{ type, before, after }`, where the sides are lists of parts or null. */
export function diffRows(before, after) {
  const rows = [];
  let removed = [];
  let added = [];
  const flush = () => {
    for (let i = 0; i < Math.max(removed.length, added.length); i += 1) {
      if (removed[i] !== undefined && added[i] !== undefined) {
        const [left, right] = diffWords(removed[i], added[i]);
        rows.push({ type: 'changed', before: left, after: right });
      } else if (removed[i] !== undefined) rows.push({ type: 'removed', before: [{ text: removed[i] }], after: null });
      else rows.push({ type: 'added', before: null, after: [{ text: added[i] }] });
    }
    removed = [];
    added = [];
  };
  for (const { type, value } of diffLists(contentLines(before), contentLines(after))) {
    if (type === 'removed') removed.push(value);
    else if (type === 'added') added.push(value);
    else {
      flush();
      rows.push({ type: 'same', before: [{ text: value }], after: [{ text: value }] });
    }
  }
  flush();
  return rows;
}
