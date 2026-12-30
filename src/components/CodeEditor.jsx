import { useMemo, useRef } from 'react';
import { highlight } from '../lib/highlight.js';
import { useControlled, useField, useStrings } from '../lib/hooks.js';
import { cx } from '../lib/utils.js';
import { insertText } from './editorDom.js';

const INDENT = '  ';

/**
 * A code field with line numbers and colors, as in the theme file editor.
 * Tab indents; press Escape first to leave the field with Tab.
 * @param {string} [props.value] - Code
 * @param {string} [props.defaultValue=''] - Initial code when uncontrolled
 * @param {(value: string) => void} [props.onChange] - Receives the code
 * @param {'html'|'css'|'js'|'json'|'php'|'text'} [props.language='html'] - Colors
 * @param {number} [props.height=320] - Height in pixels
 * @param {boolean} [props.readOnly] - Shows the code only
 */
export function CodeEditor({ value, defaultValue = '', onChange, language = 'html', height = 320, readOnly, className, style, ...rest }) {
  const t = useStrings();
  const [code, setCode] = useControlled(value, defaultValue, onChange);
  const leaving = useRef(false);
  const parts = useMemo(() => highlight(code, language), [code, language]);
  const lines = useMemo(() => code.split('\n').length, [code]);
  const field = useField(rest);

  const replaceLines = (area, change) => {
    const { selectionStart, selectionEnd, value: text } = area;
    const from = text.lastIndexOf('\n', selectionStart - 1) + 1;
    const next = text.indexOf('\n', selectionEnd);
    const to = next < 0 ? text.length : next;
    const before = text.slice(from, to);
    const after = before.split('\n').map(change).join('\n');
    if (after === before) return;
    area.setSelectionRange(from, to);
    insertText(area, after);
    area.setSelectionRange(from, from + after.length);
  };
  const onKeyDown = (e) => {
    const area = e.currentTarget;
    const { selectionStart: from, selectionEnd: to, value: text } = area;
    if (e.key === 'Escape') {
      leaving.current = true;
      return;
    }
    const leave = leaving.current;
    if (e.key !== 'Shift') leaving.current = false;
    if (readOnly || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Tab' && !leave) {
      e.preventDefault();
      if (e.shiftKey) replaceLines(area, (line) => line.replace(/^( {1,2}|\t)/, ''));
      else if (text.slice(from, to).includes('\n')) replaceLines(area, (line) => (line ? INDENT + line : line));
      else insertText(area, INDENT);
    } else if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
      const indent = /^[ \t]*/.exec(text.slice(text.lastIndexOf('\n', from - 1) + 1, from))[0];
      if (!indent) return;
      e.preventDefault();
      insertText(area, `\n${indent}`);
    }
  };

  return (
    <div className={cx('cl-code-editor', className)} style={{ height, ...style }}>
      <div className="cl-code-lines" aria-hidden="true">
        {Array.from({ length: lines }, (_, i) => i + 1).join('\n')}
      </div>
      <div className="cl-code-text">
        <pre aria-hidden="true">
          {parts.map((part, i) => (part.type ? <span key={i} className={`is-${part.type}`}>{part.text}</span> : part.text))}
          {'\n'}
        </pre>
        <textarea
          value={code}
          onChange={(e) => setCode(e.target.value)}
          onKeyDown={onKeyDown}
          onFocus={() => {
            leaving.current = false;
          }}
          readOnly={readOnly}
          wrap="off"
          dir="ltr"
          spellCheck={false}
          autoCapitalize="none"
          autoComplete="off"
          title={readOnly ? undefined : t.codeHint}
          {...field}
        />
      </div>
    </div>
  );
}
