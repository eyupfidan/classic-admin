// A small highlighter for the languages of themes and settings. It colors, it does not parse.
const C_COMMENT = String.raw`\/\*[\s\S]*?(?:\*\/|$)`;
const STRING = String.raw`"(?:[^"\\\n]|\\[\s\S])*"?|'(?:[^'\\\n]|\\[\s\S])*'?`;
const NUMBER = String.raw`\b\d+(?:\.\d+)?(?:[a-z%]+\b)?`;
const words = (list) => String.raw`\b(?:${list.split(' ').join('|')})\b`;

const rules = {
  js: [
    ['comment', String.raw`\/\/[^\n]*|${C_COMMENT}`],
    ['string', String.raw`${STRING}|\x60(?:[^\x60\\]|\\[\s\S])*\x60?`],
    ['keyword', words('async await break case catch class const continue default delete do else export extends false finally for from function if import in instanceof let new null of return static super switch this throw true try typeof undefined var void while yield')],
    ['number', NUMBER],
    ['name', String.raw`\b[A-Za-z_$][\w$]*(?=\s*\()`],
  ],
  css: [
    ['comment', C_COMMENT],
    ['string', STRING],
    ['keyword', String.raw`@[\w-]+|![a-z]+`],
    ['name', String.raw`--[\w-]+|[\w-]+(?=\s*:[^{}]*[;}\n])`],
    ['number', String.raw`#[\da-f]{3,8}\b|-?${NUMBER}|\d+%`],
  ],
  json: [
    ['name', String.raw`"(?:[^"\\\n]|\\.)*"(?=\s*:)`],
    ['string', String.raw`"(?:[^"\\\n]|\\.)*"?`],
    ['keyword', words('true false null')],
    ['number', String.raw`-?${NUMBER}`],
  ],
  php: [
    ['comment', String.raw`(?:\/\/|#(?!\[))(?:(?!\?>)[^\n])*|${C_COMMENT}`],
    ['string', STRING],
    ['name', String.raw`\$\w+|\b\w+(?=\s*\()`],
    ['keyword', String.raw`<\?(?:php|=)?|\?>|${words('abstract and array as break case catch class const continue declare default do echo else elseif endforeach endif endwhile extends false final fn for foreach function global if implements include include_once instanceof interface isset match namespace new null or private protected public require require_once return static switch throw trait true try unset use while')}`],
    ['number', NUMBER],
  ],
};
const compiled = Object.fromEntries(
  Object.entries(rules).map(([language, list]) => [
    language,
    { names: list.map(([name]) => name), pattern: new RegExp(list.map(([, source]) => `(${source})`).join('|'), language === 'css' ? 'gi' : 'g') },
  ]),
);

function scan(code, language) {
  const { names, pattern } = compiled[language];
  const parts = [];
  let at = 0;
  for (const match of code.matchAll(pattern)) {
    if (!match[0]) continue;
    if (match.index > at) parts.push({ text: code.slice(at, match.index) });
    parts.push({ type: names[match.slice(1).findIndex((group) => group !== undefined)], text: match[0] });
    at = match.index + match[0].length;
  }
  if (at < code.length) parts.push({ text: code.slice(at) });
  return parts;
}

function scanTag(tag) {
  const parts = [];
  const pattern = /(<\/?[\w:-]+|\/?>)|("[^"]*"?|'[^']*'?)|([\w:@.-]+)|([\s\S])/g;
  for (const [text, bracket, string, attribute] of tag.matchAll(pattern)) {
    parts.push({ type: bracket ? 'keyword' : string ? 'string' : attribute ? 'name' : undefined, text });
  }
  return parts;
}

function scanHTML(code) {
  const parts = [];
  const pattern = /(<!--[\s\S]*?(?:-->|$)|<!doctype[^>]*>?)|(<\?[\s\S]*?(?:\?>|$))|(<\/?[a-z][^>]*>?)/gi;
  let at = 0;
  let inside = null; // the language of an open <script> or <style>
  const plain = (text) => (text ? (inside ? scan(text, inside) : [{ text }]) : []);
  for (const match of code.matchAll(pattern)) {
    const [text, comment, php] = match;
    const closes = /^<\/(script|style)/i.test(text);
    if (inside && !closes && !php) continue;
    parts.push(...plain(code.slice(at, match.index)));
    if (comment) parts.push({ type: 'comment', text });
    else if (php) parts.push(...scan(text, 'php'));
    else parts.push(...scanTag(text));
    if (closes) inside = null;
    else if (/^<script\b(?![^>]*\/>)/i.test(text)) inside = 'js';
    else if (/^<style\b/i.test(text)) inside = 'css';
    at = match.index + text.length;
  }
  parts.push(...plain(code.slice(at)));
  return parts;
}

export const languages = ['html', 'css', 'js', 'json', 'php', 'text'];

/** Splits code into `{ type, text }` parts. All texts together are always exactly the code. */
export function highlight(code, language) {
  // Coloring very long files on every key press would make typing slow.
  if (language === 'text' || !languages.includes(language) || code.length > 120_000) return [{ text: code }];
  return language === 'html' || language === 'php' ? scanHTML(code) : scan(code, language);
}
