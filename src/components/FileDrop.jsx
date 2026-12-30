import { useRef, useState } from 'react';
import { useStrings } from '../lib/hooks.js';
import { cx, formatBytes } from '../lib/utils.js';
import { Button } from './Button.jsx';

const accepts = (file, accept) =>
  !accept ||
  accept.split(',').some((rule) => {
    const r = rule.trim().toLowerCase();
    if (r.startsWith('.')) return file.name.toLowerCase().endsWith(r);
    return r.endsWith('/*') ? file.type.startsWith(r.slice(0, -1)) : file.type === r;
  });

/**
 * The dashed upload area. Checks type and size before handing files over.
 * @param {(files: File[]) => void} props.onFiles - Receives the accepted files
 * @param {(messages: string[]) => void} [props.onReject] - Receives messages for refused files; shown inline when omitted
 * @param {string} [props.accept] - Same format as `<input accept>`
 * @param {number} [props.maxSize] - Limit per file in bytes
 * @param {boolean} [props.multiple=true] - Allows several files
 */
export function FileDrop({ onFiles, onReject, accept, maxSize, multiple = true, className, children, ...rest }) {
  const t = useStrings();
  const input = useRef(null);
  const [over, setOver] = useState(false);
  const [errors, setErrors] = useState([]);
  const receive = (list) => {
    const files = multiple ? [...list] : [...list].slice(0, 1);
    const messages = [];
    const good = files.filter((file) => {
      if (!accepts(file, accept)) messages.push(t.fileType(file.name));
      else if (maxSize && file.size > maxSize) messages.push(t.fileTooLarge(file.name));
      else return true;
      return false;
    });
    if (onReject) messages.length && onReject(messages);
    else setErrors(messages);
    if (good.length) onFiles?.(good);
  };
  return (
    <div
      className={cx('cl-drop', over && 'is-over', className)}
      onDragOver={(e) => {
        if (!e.dataTransfer.types.includes('Files')) return;
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget) && setOver(false)}
      onDrop={(e) => {
        if (!e.dataTransfer.files.length) return;
        e.preventDefault();
        setOver(false);
        receive(e.dataTransfer.files);
      }}
      {...rest}
    >
      <p className="cl-drop-title">{t.dropFiles}</p>
      <p>{t.or}</p>
      <Button size="hero" onClick={() => input.current.click()}>
        {t.selectFiles}
      </Button>
      <input
        ref={input}
        type="file"
        hidden
        accept={accept}
        multiple={multiple}
        onChange={(e) => {
          receive(e.target.files);
          e.target.value = '';
        }}
      />
      {maxSize && <p className="cl-help">{t.maxSize(formatBytes(maxSize))}</p>}
      {errors.length > 0 && (
        <div className="cl-field-error" role="alert">
          {errors.map((message) => (
            <p key={message}>{message}</p>
          ))}
        </div>
      )}
      {children}
    </div>
  );
}
