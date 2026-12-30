import createDOMPurify from 'dompurify';

const TAGS =
  'p br div span strong b em i u del ins s blockquote cite code pre ul ol li hr a img h1 h2 h3 h4 h5 h6 figure figcaption sub sup table tbody thead tr td th'.split(
    ' ',
  );
const ATTRS = 'src alt title href target rel width height class style datetime colspan rowspan'.split(' ');
const STYLE =
  /^(text-align|color|background-color|padding-left|font-weight|font-style|text-decoration|float|width|height|margin-left|margin-right):[ #a-z0-9.,%()-]+$/i;

let purifier;

// A private DOMPurify instance, so the hooks never leak into the host app.
function getPurifier() {
  if (purifier) return purifier;
  if (typeof window === 'undefined') return null;
  purifier = createDOMPurify(window);
  purifier.addHook('uponSanitizeAttribute', (_node, data) => {
    if (data.attrName !== 'style') return;
    data.attrValue = data.attrValue
      .split(';')
      .map((rule) => rule.trim())
      .filter((rule) => STYLE.test(rule) && !/url|expression|var\(/i.test(rule))
      .join('; ');
  });
  purifier.addHook('afterSanitizeAttributes', (node) => {
    if (node.tagName === 'A' && node.getAttribute('target') === '_blank') node.setAttribute('rel', 'noopener');
  });
  return purifier;
}

/** Cleans post HTML with the same allow list as the original panel. Returns '' on the server. */
export const sanitizeHTML = (value) =>
  getPurifier()?.sanitize(value ?? '', { ALLOWED_TAGS: TAGS, ALLOWED_ATTR: ATTRS, ALLOW_DATA_ATTR: false }) ?? '';
