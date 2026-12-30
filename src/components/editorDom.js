import { sanitizeHTML } from '../lib/sanitize.js';

export const escapeHTML = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);

/** Editor DOM → stored HTML: sanitized, semantic tags, one block per line, '' when empty. */
export function serialize(root) {
  if (!root.textContent.trim() && !root.querySelector('img, hr, table')) return '';
  return sanitizeHTML(root.innerHTML)
    .replace(/<(\/?)b>/g, '<$1strong>')
    .replace(/<(\/?)i>/g, '<$1em>')
    .replace(/(<\/(?:p|h[1-6]|ul|ol|blockquote|pre|table|figure)>|<hr[^>]*>)(?=<)/g, '$1\n');
}

/** Pasted HTML without the classes and inline styles other programs bring along. */
export function cleanPaste(html) {
  const template = document.createElement('template');
  template.innerHTML = sanitizeHTML(html);
  for (const el of template.content.querySelectorAll('[class], [style]')) {
    el.removeAttribute('class');
    el.removeAttribute('style');
  }
  for (const span of template.content.querySelectorAll('span')) span.replaceWith(...span.childNodes);
  return template.innerHTML;
}

export function selectionInside(root) {
  const selection = document.getSelection();
  if (!root || !selection?.rangeCount) return null;
  const range = selection.getRangeAt(0);
  return root.contains(range.commonAncestorContainer) ? range : null;
}

export function closest(root, node, selector) {
  const el = node?.nodeType === 1 ? node : node?.parentElement;
  const found = el?.closest(selector);
  return found && found !== root && root.contains(found) ? found : null;
}

const BLOCKS = 'p, h1, h2, h3, h4, h5, h6, pre, blockquote, div, figure';

export function selectedBlocks(root, range) {
  const blocks = [...root.querySelectorAll(BLOCKS)].filter((el) => range.intersectsNode(el) && !el.querySelector(BLOCKS));
  return blocks.length ? blocks : [closest(root, range.startContainer, BLOCKS)].filter(Boolean);
}

export const normalizeURL = (text) => {
  const url = text.trim();
  if (!url || /^([a-z][a-z0-9+.-]*:|\/|#|\?|\.)/i.test(url)) return url;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(url)) return `mailto:${url}`;
  return /^[\w-]+(\.[\w-]+)+/.test(url) ? `https://${url}` : url;
};

/** Types into a textarea in a way that keeps the browser's undo history. */
export function insertText(area, text) {
  area.focus({ preventScroll: true });
  if (document.execCommand?.('insertText', false, text)) return;
  area.setRangeText(text, area.selectionStart, area.selectionEnd, 'end');
  area.dispatchEvent(new Event('input', { bubbles: true }));
}
