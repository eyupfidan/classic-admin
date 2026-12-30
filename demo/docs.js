// Everything the showcase documents is read from the source files, so it cannot drift from the code.
const components = import.meta.glob('../src/components/*.jsx', { query: '?raw', import: 'default', eager: true });
const examples = import.meta.glob('./examples/*.jsx', { query: '?raw', import: 'default', eager: true });
// The build shortens function names, so an example is identified by its export instead of `Example.name`.
const exportNames = new Map(
  Object.values(import.meta.glob('./examples/*.jsx', { eager: true })).flatMap((file) =>
    Object.entries(file).map(([name, value]) => [value, name]),
  ),
);

/** { Button: { text, props: [{ name, type, required, initial, text }] } } */
export const api = {};
for (const source of Object.values(components)) {
  for (const [, comment, name] of source.matchAll(/\/\*\*((?:(?!\*\/)[\s\S])*)\*\/\s*export function ([A-Z]\w*)/g)) {
    const lines = comment.split('\n').map((line) => line.replace(/^\s*\* ?/, '').trim()).filter(Boolean);
    const props = lines
      .map((line) => /^@param \{(.*)\} (\[?)props\.(\w+)(?:=([^\]]*))?\]?\s+- (.*)$/.exec(line))
      .filter(Boolean)
      .map(([, type, optional, prop, initial, text]) => ({ name: prop, type, required: !optional, initial, text }));
    api[name] = { text: lines.filter((line) => !line.startsWith('@')).join(' '), props };
  }
}

/** Source of one example, with `L('en', 'tr')` replaced by the text of the current language. */
export function exampleCode(Example, lang) {
  const name = exportNames.get(Example);
  const source = Object.values(examples).find((s) => s.includes(`export function ${name}(`)) ?? '';
  const start = source.indexOf(`export function ${name}(`);
  const string = String.raw`('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")`;
  return source
    .slice(start, source.indexOf('\n}\n', start) + 2)
    .replace(/^export /, '')
    .replace(/ {2}const (L|lang) = use\w+\(\);\n/g, '')
    .replace(new RegExp(String.raw`\bL\(\s*${string},\s*${string},?\s*\)`, 'g'), (_, en, tr) => (lang === 'tr' ? tr : en))
    .replace(/=\{'([^'"\\]*)'\}/g, '="$1"')
    .replace(/(^|>|\s)\{'([^'\\{}<>]*)'\}(?=\s*<|\n)/gm, '$1$2')
    .replace(/\blang\b(?=\))/g, `'${lang}'`);
}
