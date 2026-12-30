const escapes = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
const escape = (text) => String(text ?? '').replace(/[&<>"]/g, (c) => escapes[c]);

/** HTML of a gallery, ready for `insertHTML()` of the editor. Styled inside the editor and `Article`. */
export const galleryHTML = (items, columns = 3) =>
  `<div class="cl-gallery cl-gallery-${columns}">${items
    .map((item) => `<figure><img src="${escape(item.src)}" alt="${escape(item.alt)}">${item.caption ? `<figcaption>${escape(item.caption)}</figcaption>` : ''}</figure>`)
    .join('')}</div><p><br></p>`;

/** Splits post HTML at "Read more" and at page breaks: `{ teaser, pages }`. `teaser` is null without a "Read more" line. */
export function splitContent(html) {
  const template = document.createElement('template');
  template.innerHTML = html ?? '';
  const root = template.content;
  for (const mark of root.querySelectorAll('hr.cl-more, hr.cl-page-break')) {
    // A line inside a quote or a gallery divides that element too, so no text gets lost.
    while (mark.parentNode !== root) {
      const parent = mark.parentNode;
      const rest = parent.cloneNode(false);
      while (mark.nextSibling) rest.append(mark.nextSibling);
      parent.after(mark, ...(rest.childNodes.length ? [rest] : []));
      if (!parent.childNodes.length) parent.remove();
    }
  }
  const pages = [''];
  let teaser = null;
  for (const node of root.childNodes) {
    const mark = node.nodeName === 'HR' && node.classList;
    if (mark && mark.contains('cl-page-break')) pages.push('');
    else if (mark && mark.contains('cl-more')) teaser ??= pages.join('').trim();
    else pages[pages.length - 1] += node.nodeType === 1 ? node.outerHTML : escape(node.textContent);
  }
  return { teaser, pages: pages.map((page) => page.trim()) };
}
