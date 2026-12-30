import { useCallback, useEffect, useId, useImperativeHandle, useRef, useState } from 'react';
import { useControlled, useStrings } from '../lib/hooks.js';
import { sanitizeHTML } from '../lib/sanitize.js';
import { countWords, cx } from '../lib/utils.js';
import { Button } from './Button.jsx';
import { Floating } from './Floating.jsx';
import { Icon } from './Icon.jsx';
import { Checkbox, Select, TextInput } from './Inputs.jsx';
import { cleanPaste, closest, escapeHTML, insertText, normalizeURL, selectedBlocks, selectionInside, serialize } from './editorDom.js';

const ROWS = [
  [
    ['bold', 'editor-bold'],
    ['italic', 'editor-italic'],
    ['bullist', 'editor-ul'],
    ['numlist', 'editor-ol'],
    ['blockquote', 'editor-quote'],
    ['alignleft', 'editor-alignleft'],
    ['aligncenter', 'editor-aligncenter'],
    ['alignright', 'editor-alignright'],
    ['link', 'admin-links'],
    ['unlink', 'editor-unlink'],
    ['more', 'editor-insertmore'],
    ['kitchensink', 'editor-kitchensink'],
    ['fullscreen', 'editor-expand'],
  ],
  [
    ['strikethrough', 'editor-strikethrough'],
    ['hr', 'minus'],
    ['forecolor', 'editor-textcolor'],
    ['removeformat', 'editor-removeformatting'],
    ['charmap', 'editor-customchar'],
    ['pagebreak', 'editor-break'],
    ['outdent', 'editor-outdent'],
    ['indent', 'editor-indent'],
    ['undo', 'undo'],
    ['redo', 'redo'],
  ],
];
const COMMANDS = {
  bold: 'bold',
  italic: 'italic',
  strikethrough: 'strikeThrough',
  bullist: 'insertUnorderedList',
  numlist: 'insertOrderedList',
  alignleft: 'justifyLeft',
  aligncenter: 'justifyCenter',
  alignright: 'justifyRight',
  unlink: 'unlink',
  removeformat: 'removeFormat',
  undo: 'undo',
  redo: 'redo',
};
const STATEFUL = ['bold', 'italic', 'strikethrough', 'bullist', 'numlist', 'alignleft', 'aligncenter', 'alignright'];
const QUICKTAGS = [
  ['b', 'strong'],
  ['i', 'em'],
  ['link', 'a'],
  ['b-quote', 'blockquote'],
  ['del', 'del'],
  ['ins', 'ins'],
  ['img', 'img'],
  ['ul', 'ul'],
  ['ol', 'ol'],
  ['li', 'li'],
  ['code', 'code'],
  ['more', 'more'],
];
const LINES = { hr: '<hr>', more: '<hr class="cl-more">', pagebreak: '<hr class="cl-page-break">' };
const COLORS = ['#1d2327', '#50575e', '#8c8f94', '#b32d2e', '#d63638', '#996800', '#dba617', '#007017', '#00a32a', '#135e96', '#2271b1', '#72aee6', '#6b21a8', '#9d174d'];
const CHARACTERS = [...'“”‘’«»—–…•·©®™§¶†‡°±×÷≈≠≤≥∞½¼¾€£¥₺¢←↑→↓✓✗★☆♥'];

function LinkPanel({ initial, kind, onSubmit }) {
  const t = useStrings();
  const [url, setUrl] = useState(initial.url);
  const [newTab, setNewTab] = useState(initial.newTab);
  const submit = () => onSubmit(normalizeURL(url), newTab);
  // Not a <form>: the editor often sits inside the host page's own form.
  return (
    <div className="cl-editor-link">
      <div>
        <TextInput
          data-autofocus
          width="full"
          value={url}
          onChange={setUrl}
          aria-label={kind === 'img' ? t.editor.imageUrl : t.editor.url}
          placeholder={kind === 'img' ? t.editor.imageUrl : t.editor.url}
          onKeyDown={(e) => {
            if (e.key !== 'Enter') return;
            e.preventDefault();
            submit();
          }}
        />
        <Button variant="primary" onClick={submit}>
          {t.apply}
        </Button>
      </div>
      {kind === 'link' && <Checkbox label={t.editor.newTab} checked={newTab} onChange={setNewTab} />}
    </div>
  );
}

/**
 * The classic post editor: Visual and Text tabs, two-row toolbar, quicktags and word count.
 * Output is always sanitized HTML. No TinyMCE needed.
 * @param {string} [props.value] - HTML content
 * @param {(html: string) => void} [props.onChange] - Receives the cleaned HTML
 * @param {Function} [props.onAddMedia] - Shows the "Add Media" button; insert the result with `ref.current.insertHTML()`
 * @param {ReactNode} [props.status] - Text at the end of the status bar
 * @param {number} [props.height=420] - Initial height of the writing area
 * @param {string} [props.label] - Accessible name
 * @param {Ref} [props.ref] - Handle with `focus()` and `insertHTML(html)`
 * @param {string} [props.defaultValue=''] - Initial HTML when uncontrolled
 * @param {ReactNode} [props.mediaButtons] - More buttons next to "Add Media"
 * @param {string} [props.placeholder] - Shown while the editor is empty
 */
export function ClassicEditor({
  value,
  defaultValue = '',
  onChange,
  onAddMedia,
  mediaButtons,
  status,
  height = 420,
  label,
  placeholder,
  className,
  ref,
  ...rest
}) {
  const t = useStrings();
  const id = useId();
  const [html, setHtml] = useControlled(value, defaultValue, onChange);
  const [mode, setMode] = useState('visual');
  const [source, setSource] = useState('');
  const [expanded, setExpanded] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [state, setState] = useState({ format: 'p', on: [] });
  const [cursor, setCursor] = useState('bold');
  const [panel, setPanel] = useState(null);
  const [openTags, setOpenTags] = useState([]);
  const [words, setWords] = useState(0);
  const root = useRef(null);
  const area = useRef(null);
  const range = useRef(null);
  const anchor = useRef(null);
  const last = useRef(null);

  // Load outside changes only; writing back our own output would move the caret.
  useEffect(() => {
    if (html === last.current) return;
    last.current = html;
    range.current = null;
    if (root.current) root.current.innerHTML = sanitizeHTML(html);
    setSource(html);
  }, [html]);
  useEffect(() => setWords(countWords(html)), [html]);

  const emit = useCallback(() => {
    const next = serialize(root.current);
    if (next === last.current) return;
    last.current = next;
    setHtml(next);
  }, [setHtml]);

  const refresh = useCallback(() => {
    const now = selectionInside(root.current);
    if (!now) return;
    range.current = now.cloneRange();
    const on = STATEFUL.filter((name) => document.queryCommandState(COMMANDS[name]));
    if (closest(root.current, now.startContainer, 'blockquote')) on.push('blockquote');
    if (closest(root.current, now.startContainer, 'a')) on.push('link');
    const block = closest(root.current, now.startContainer, 'h1, h2, h3, h4, h5, h6, pre, p');
    const format = block?.tagName.toLowerCase() ?? 'p';
    setState((old) => (old.format === format && old.on.join() === on.join() ? old : { format, on }));
  }, []);
  useEffect(() => {
    document.addEventListener('selectionchange', refresh);
    return () => document.removeEventListener('selectionchange', refresh);
  }, [refresh]);

  useEffect(() => {
    if (!fullscreen) return undefined;
    const { overflow } = document.documentElement.style;
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = overflow;
    };
  }, [fullscreen]);

  const restore = () => {
    // `selectionchange` fires late; a selection that is still in the editor is always the newer one.
    if (document.activeElement === root.current && selectionInside(root.current)) return;
    root.current.focus({ preventScroll: true });
    if (!range.current) return;
    const selection = document.getSelection();
    selection.removeAllRanges();
    selection.addRange(range.current);
  };
  const exec = (command, argument, css = false) => {
    restore();
    document.execCommand('styleWithCSS', false, css);
    if (argument === undefined) document.execCommand(command);
    else document.execCommand(command, false, argument);
    emit();
    refresh();
  };

  const insertHTML = (markup) => {
    if (mode === 'visual') {
      if (!range.current) {
        // Nothing was clicked yet: add to the end.
        const end = document.createRange();
        end.selectNodeContents(root.current);
        end.collapse(false);
        range.current = end;
      }
      exec('insertHTML', sanitizeHTML(markup));
    } else insertText(area.current, sanitizeHTML(markup));
  };
  useImperativeHandle(ref, () => ({
    focus: () => (mode === 'visual' ? restore() : area.current.focus()),
    insertHTML,
  }));

  const indent = (by) => {
    restore();
    const now = selectionInside(root.current);
    if (!now) return;
    if (closest(root.current, now.startContainer, 'li')) return exec(by > 0 ? 'indent' : 'outdent');
    for (const el of selectedBlocks(root.current, now)) {
      const next = Math.max(0, (parseInt(el.style.paddingLeft, 10) || 0) + by * 30);
      el.style.paddingLeft = next ? `${next}px` : '';
      if (!el.getAttribute('style')) el.removeAttribute('style');
    }
    return emit();
  };
  const quote = () => {
    restore();
    const now = selectionInside(root.current);
    const current = now && closest(root.current, now.startContainer, 'blockquote');
    if (!current) exec('formatBlock', 'blockquote');
    else exec(current.querySelector('p, h1, h2, h3, h4, h5, h6, ul, ol, pre') ? 'outdent' : 'formatBlock', 'p');
  };

  const openPanel = (kind, button) => {
    anchor.current = button;
    const link = kind === 'link' && mode === 'visual' && range.current && closest(root.current, range.current.startContainer, 'a');
    setPanel(panel?.kind === kind ? null : { kind, url: link ? link.getAttribute('href') : '', newTab: link ? link.target === '_blank' : false });
  };
  const closePanel = (reason) => {
    setPanel(null);
    if (reason === 'escape') (mode === 'visual' ? restore : () => area.current.focus())();
  };

  // Commands on a link apply to all of it, wherever the caret is.
  const selectLink = () => {
    restore();
    const now = selectionInside(root.current);
    const link = now && closest(root.current, now.startContainer, 'a');
    if (link) {
      const whole = document.createRange();
      whole.selectNodeContents(link);
      document.getSelection().removeAllRanges();
      document.getSelection().addRange(whole);
    }
    return { link, collapsed: !now || now.collapsed };
  };
  const applyLink = (url, newTab) => {
    setPanel(null);
    if (mode === 'text') {
      if (url) wrap(`<a href="${escapeHTML(url)}"${newTab ? ' target="_blank"' : ''}>`, '</a>', 'a');
      return;
    }
    const { link, collapsed } = selectLink();
    if (!url) return exec('unlink');
    if (!link && collapsed) {
      return insertHTML(`<a href="${escapeHTML(url)}"${newTab ? ' target="_blank"' : ''}>${escapeHTML(url)}</a>`);
    }
    exec('createLink', url);
    const after = selectionInside(root.current);
    for (const a of root.current.querySelectorAll('a')) {
      if (!after?.intersectsNode(a) || a.getAttribute('href') !== url) continue;
      if (newTab) a.target = '_blank';
      else {
        a.removeAttribute('target');
        a.removeAttribute('rel');
      }
    }
    return emit();
  };

  // A line between paragraphs. At the end of a paragraph it needs a new one to type in.
  const insertLine = (markup) => {
    restore();
    const now = selectionInside(root.current);
    const block = now && closest(root.current, now.endContainer, 'p, h1, h2, h3, h4, h5, h6, li, blockquote, pre, td');
    let rest = '';
    if (block) {
      const after = now.cloneRange();
      after.setEnd(block, block.childNodes.length);
      rest = after.toString().trim();
    }
    insertHTML(rest ? markup : `${markup}<p><br></p>`);
    // In the middle of a paragraph the caret stays between the line and the rest; typing there would make bare text.
    const caret = document.getSelection();
    const next = caret.anchorNode === root.current && root.current.childNodes[caret.anchorOffset];
    if (rest && next && next.nodeType === 1 && next.nodeName !== 'HR') caret.collapse(next, 0);
  };

  const run = (name, button) => {
    if (name === 'unlink') selectLink();
    if (LINES[name]) insertLine(LINES[name]);
    else if (COMMANDS[name]) exec(COMMANDS[name], undefined, name.startsWith('align'));
    else if (name === 'blockquote') quote();
    else if (name === 'indent' || name === 'outdent') indent(name === 'indent' ? 1 : -1);
    else if (name === 'kitchensink') setExpanded(!expanded);
    else if (name === 'fullscreen') setFullscreen(!fullscreen);
    else openPanel(name, button);
  };

  // Text mode
  function wrap(before, after, tag) {
    const { selectionStart: from, selectionEnd: to, value: text } = area.current;
    if (from !== to) insertText(area.current, before + text.slice(from, to) + after);
    else if (openTags.includes(tag)) {
      insertText(area.current, after);
      setOpenTags(openTags.filter((o) => o !== tag));
    } else {
      insertText(area.current, before);
      if (after) setOpenTags([...openTags, tag]);
    }
  }
  const quicktag = (tag, button) => {
    if (tag === 'a' && !openTags.includes('a')) openPanel('link', button);
    else if (tag === 'img') openPanel('img', button);
    else if (LINES[tag]) insertText(area.current, `\n${LINES[tag]}\n`);
    else wrap(`<${tag}>`, `</${tag}>`, tag);
  };
  const switchMode = (next) => {
    if (next === mode) return;
    setPanel(null);
    setOpenTags([]);
    range.current = null;
    if (next === 'text') setSource(html);
    else root.current.innerHTML = sanitizeHTML(html);
    setMode(next);
  };

  const hold = (e) => e.preventDefault(); // keeps the selection while a toolbar button is pressed
  const toolbarKeys = (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step || e.target.tagName !== 'BUTTON') return;
    e.preventDefault();
    const buttons = [...e.currentTarget.querySelectorAll('button')];
    const next = buttons[(buttons.indexOf(e.target) + step + buttons.length) % buttons.length];
    setCursor(next.dataset.tool);
    next.focus();
  };

  return (
    <div
      className={cx('cl-editor', fullscreen && 'is-fullscreen', className)}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && fullscreen) setFullscreen(false);
      }}
      {...rest}
    >
      <div className="cl-editor-tools">
        <div>
          {onAddMedia && (
            <Button icon="admin-media" onClick={() => onAddMedia()}>
              {t.addMedia}
            </Button>
          )}
          {mediaButtons}
        </div>
        <div className="cl-editor-tabs">
          <button type="button" aria-pressed={mode === 'visual'} onClick={() => switchMode('visual')}>
            {t.visual}
          </button>
          <button type="button" aria-pressed={mode === 'text'} onClick={() => switchMode('text')}>
            {t.text}
          </button>
        </div>
      </div>

      <div className="cl-editor-box">
        {mode === 'visual' ? (
          <div className="cl-editor-toolbar" role="toolbar" aria-label={t.toolbar} aria-controls={id} onKeyDown={toolbarKeys}>
            {ROWS.slice(0, expanded ? 2 : 1).map((row, i) => (
              <div key={row[0][0]}>
                {i === 0 && (
                  <Select
                    aria-label={t.editor.format}
                    value={state.format}
                    onChange={(format) => exec('formatBlock', format)}
                    options={Object.entries(t.formats).map(([tag, text]) => ({ value: tag, label: text }))}
                  />
                )}
                {row.map(([name, icon]) => {
                  const toggle = STATEFUL.includes(name) || name === 'blockquote' || name === 'link';
                  const on = name === 'kitchensink' ? expanded : name === 'fullscreen' ? fullscreen : state.on.includes(name);
                  const popup = ['link', 'forecolor', 'charmap'].includes(name);
                  return (
                    <button
                      key={name}
                      type="button"
                      data-tool={name}
                      title={t.editor[name]}
                      aria-label={t.editor[name]}
                      aria-pressed={toggle || name === 'kitchensink' || name === 'fullscreen' ? on : undefined}
                      aria-haspopup={popup ? 'dialog' : undefined}
                      tabIndex={name === cursor ? 0 : -1}
                      onMouseDown={hold}
                      onFocus={() => setCursor(name)}
                      onClick={(e) => run(name, e.currentTarget)}
                    >
                      <Icon name={name === 'fullscreen' && fullscreen ? 'editor-contract' : icon} />
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        ) : (
          <div className="cl-editor-quicktags" role="toolbar" aria-label={t.toolbar} aria-controls={`${id}-source`}>
            {QUICKTAGS.map(([text, tag]) => (
              <Button key={tag} size="small" onMouseDown={hold} onClick={(e) => quicktag(tag, e.currentTarget)}>
                {openTags.includes(tag) ? `/${text}` : text}
              </Button>
            ))}
            <Button
              size="small"
              onMouseDown={hold}
              disabled={!openTags.length}
              onClick={() => {
                insertText(area.current, [...openTags].reverse().map((tag) => `</${tag}>`).join(''));
                setOpenTags([]);
              }}
            >
              {t.editor.closeTags}
            </Button>
          </div>
        )}

        <div
          ref={root}
          id={id}
          className={cx('cl-editor-area cl-content', !html && 'is-empty')}
          hidden={mode !== 'visual'}
          style={{
            height: fullscreen ? undefined : height,
            '--cl-more-label': JSON.stringify(t.readMore),
            '--cl-break-label': JSON.stringify(t.editor.pagebreak),
          }}
          contentEditable
          suppressContentEditableWarning
          role="textbox"
          aria-multiline="true"
          aria-label={label ?? t.content}
          data-placeholder={placeholder}
          onInput={emit}
          onFocus={() => {
            document.execCommand('defaultParagraphSeparator', false, 'p');
            if (root.current.childNodes.length) return;
            // Without a paragraph the first line would be bare text.
            root.current.innerHTML = '<p><br></p>';
            document.getSelection().collapse(root.current.firstChild, 0);
          }}
          onPaste={(e) => {
            const pasted = e.clipboardData.getData('text/html');
            if (!pasted) return;
            e.preventDefault();
            document.execCommand('insertHTML', false, cleanPaste(pasted));
            emit();
          }}
        />
        {mode === 'text' && (
          <textarea
            ref={area}
            id={`${id}-source`}
            className="cl-editor-source"
            style={{ height: fullscreen ? undefined : height }}
            aria-label={t.htmlContent}
            spellCheck={false}
            value={source}
            onChange={(e) => {
              setSource(e.target.value);
              const next = sanitizeHTML(e.target.value);
              last.current = next;
              setHtml(next);
            }}
          />
        )}
      </div>

      <div className="cl-statusline">
        <span>{t.wordCount(words)}</span>
        <span>{status}</span>
      </div>

      <Floating
        key={panel?.kind}
        open={Boolean(panel)}
        onClose={closePanel}
        anchor={anchor}
        role="dialog"
        aria-label={panel ? (panel.kind === 'img' ? t.editor.imageUrl : t.editor[panel.kind]) : undefined}
        className="cl-popover"
      >
        {(panel?.kind === 'link' || panel?.kind === 'img') && (
          <LinkPanel
            kind={panel.kind}
            initial={panel}
            onSubmit={(url, newTab) => {
              if (panel.kind === 'link') return applyLink(url, newTab);
              setPanel(null);
              return url && insertText(area.current, `<img src="${escapeHTML(url)}" alt="">`);
            }}
          />
        )}
        {panel?.kind === 'charmap' && (
          <div className="cl-editor-chars">
            {CHARACTERS.map((ch) => (
              <button key={ch} type="button" onMouseDown={hold} onClick={() => (setPanel(null), exec('insertText', ch))}>
                {ch}
              </button>
            ))}
          </div>
        )}
        {panel?.kind === 'forecolor' && (
          <div className="cl-editor-colors">
            {COLORS.map((color) => (
              <button
                key={color}
                type="button"
                aria-label={color}
                style={{ backgroundColor: color }}
                onMouseDown={hold}
                onClick={() => (setPanel(null), exec('foreColor', color, true))}
              />
            ))}
          </div>
        )}
      </Floating>
    </div>
  );
}
