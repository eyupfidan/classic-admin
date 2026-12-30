/**
 * Reads the JSDoc block and the parameters of every component in one source file.
 * The showcase tables and the type declarations are both built from this.
 */
export function readComponents(source) {
  const found = [];
  const pattern = /(?:\/\*\*((?:(?!\*\/)[\s\S])*)\*\/\s*)?export function ([A-Z]\w*)\(\{([\s\S]*?)\}\) \{\n/g;
  for (const [, comment = '', name, parameters] of source.matchAll(pattern)) {
    const lines = comment.split('\n').map((line) => line.replace(/^\s*\* ?/, '').trim()).filter(Boolean);
    const props = lines
      .map((line) => /^@param \{(.*)\} (\[?)props\.(\w+)(?:=(.*?))?\]?\s+- (.*)$/.exec(line))
      .filter(Boolean)
      .map(([, type, optional, prop, initial, text]) => ({ name: prop, type, required: !optional, initial, text }));
    const accepted = parameters
      .replace(/\[\]|\{\}|\[[^\]]*\]/g, '')
      .split(',')
      .map((part) => part.trim().split(/[\s:=]/)[0])
      .filter((part) => part && !part.startsWith('...'));
    found.push({ name, text: lines.filter((line) => !line.startsWith('@')).join(' '), props, accepted, open: parameters.includes('...rest') });
  }
  return found;
}
