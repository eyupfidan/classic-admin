import { useEffect, useRef, useState } from 'react';
import { useControlled, useStrings } from '../lib/hooks.js';
import { cx, formatDate } from '../lib/utils.js';
import { Avatar, Badge } from './Badge.jsx';
import { Button } from './Button.jsx';
import { Icon } from './Icon.jsx';
import { RowActions } from './ListTable.jsx';

/**
 * Icon, name and value lines, as in the publish box.
 * @param {{icon, label, value, action}[]} props.items - Lines
 */
export function MetaList({ items, className, ...rest }) {
  return (
    <ul className={cx('cl-meta', className)} {...rest}>
      {items.map((item) => (
        <li key={item.label}>
          {item.icon && <Icon name={item.icon} />}
          <span>
            {item.label} <strong>{item.value}</strong> {item.action}
          </span>
        </li>
      ))}
    </ul>
  );
}

/**
 * The "At a Glance" counters.
 * @param {{icon, label, onClick, href}[]} props.items - Counters with ready-made text such as "3 Posts"
 */
export function GlanceList({ items, className, ...rest }) {
  return (
    <ul className={cx('cl-glance', className)} {...rest}>
      {items.map(({ icon, label, ...action }) => (
        <li key={label}>
          <Icon name={icon} />
          {action.onClick || action.href ? (
            <Button variant="link" {...action}>
              {label}
            </Button>
          ) : (
            label
          )}
        </li>
      ))}
    </ul>
  );
}

/**
 * Dated events, newest first.
 * @param {{id, date, title, text, icon}[]} props.items - Events
 */
export function Timeline({ items, className, ...rest }) {
  const t = useStrings();
  return (
    <ol className={cx('cl-timeline', className)} {...rest}>
      {items.map((item, i) => (
        <li key={item.id ?? i}>
          <span className="cl-timeline-mark">
            <Icon name={item.icon ?? 'marker'} size={16} />
          </span>
          <div>
            <time dateTime={item.date}>
              {formatDate(item.date, t.code, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
            </time>
            <strong>{item.title}</strong>
            {item.text && <p>{item.text}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}

/**
 * Star rating. Becomes an input when `onChange` is set.
 * @param {number} props.value - Rating, halves allowed
 * @param {number} [props.max=5] - Number of stars
 * @param {number} [props.count] - Number of reviews shown after the stars
 * @param {(value: number) => void} [props.onChange] - Makes the stars clickable
 */
export function Rating({ value, max = 5, count, onChange, className, ...rest }) {
  const t = useStrings();
  const [hover, setHover] = useState(0);
  const rounded = Math.round((hover || value) * 2) / 2;
  const icon = (n) => (rounded >= n ? 'star-filled' : rounded >= n - 0.5 ? 'star-half' : 'star-empty');
  const stars = Array.from({ length: max }, (_, i) => i + 1);
  const text = t.rating(new Intl.NumberFormat(t.code, { maximumFractionDigits: 1 }).format(value), max);
  return (
    <span className={cx('cl-rating', className)} onPointerLeave={() => setHover(0)} {...rest}>
      {onChange ? (
        <span role="group" aria-label={text}>
          {stars.map((n) => (
            <button key={n} type="button" aria-label={t.rateWith(n)} aria-pressed={n === value} onPointerEnter={() => setHover(n)} onClick={() => onChange(n)}>
              <Icon name={icon(n)} />
            </button>
          ))}
        </span>
      ) : (
        <span role="img" aria-label={text}>
          {stars.map((n) => (
            <Icon key={n} name={icon(n)} />
          ))}
        </span>
      )}
      {count !== undefined && <span className="cl-muted">({new Intl.NumberFormat(t.code).format(count)})</span>}
    </span>
  );
}

/**
 * The card from the "Add Plugins" screen.
 * @param {string} props.name - Extension name
 * @param {string} props.description - One or two sentences
 * @param {string} [props.icon='admin-plugins'] - Dashicon used when there is no `image`
 * @param {string} [props.image] - Logo address
 * @param {string} [props.author] - Author name
 * @param {number} [props.rating] - Average rating
 * @param {number} [props.reviews] - Number of reviews
 * @param {ReactNode} [props.action] - Install button
 * @param {ReactNode} [props.meta] - Text at the end of the gray strip
 */
export function ExtensionCard({ name, description, icon = 'admin-plugins', image, author, rating, reviews, action, meta, className, ...rest }) {
  const t = useStrings();
  return (
    <article className={cx('cl-extension', className)} {...rest}>
      <div className="cl-extension-top">
        {image ? <img src={image} alt="" /> : <span className="cl-extension-icon"><Icon name={icon} size={40} /></span>}
        <div>
          <h3>{name}</h3>
          <p>{description}</p>
          {author && <cite>{t.by(author)}</cite>}
        </div>
        {action && <div className="cl-extension-action">{action}</div>}
      </div>
      {(rating !== undefined || meta) && (
        <div className="cl-extension-bottom">
          {rating !== undefined && <Rating value={rating} count={reviews} />}
          {meta && <span>{meta}</span>}
        </div>
      )}
    </article>
  );
}

/**
 * The card from the "Themes" screen.
 * @param {string} props.name - Theme name
 * @param {string} props.image - Screenshot address
 * @param {boolean} [props.active] - Marks the theme in use
 * @param {Function} [props.onDetails] - Opens the details
 * @param {ReactNode} [props.actions] - Buttons in the footer
 */
export function ThemeCard({ name, image, active, onDetails, actions, className, ...rest }) {
  const t = useStrings();
  return (
    <article className={cx('cl-theme', active && 'is-active', className)} {...rest}>
      <button type="button" className="cl-theme-shot" onClick={onDetails} aria-label={`${t.themeDetails}: ${name}`}>
        <img src={image} alt="" />
        <span aria-hidden="true">{t.themeDetails}</span>
      </button>
      <footer>
        <h3>
          {active && <span>{t.active}: </span>}
          {name}
        </h3>
        {actions && <div>{actions}</div>}
      </footer>
    </article>
  );
}

/**
 * One comment with its moderation links.
 * @param {string} props.author - Commenter's name
 * @param {string} [props.avatar] - Picture address
 * @param {string} props.date - ISO date
 * @param {boolean} [props.pending] - Highlights a comment that waits for approval
 * @param {string} [props.pendingLabel] - Badge text for pending comments
 * @param {object[]} [props.actions] - Links, see `RowActions`
 */
export function CommentItem({ author, avatar, date, pending, pendingLabel, actions, className, children, ...rest }) {
  const t = useStrings();
  return (
    <article className={cx('cl-comment', pending && 'is-pending', className)} {...rest}>
      <Avatar name={author} src={avatar} size={50} aria-hidden="true" />
      <div>
        <header>
          <strong>{author}</strong>
          <time dateTime={date}>{formatDate(date, t.code)}</time>
          {pending && <Badge type="warning">{pendingLabel ?? t.statuses.pending}</Badge>}
        </header>
        <div className="cl-comment-text">{children}</div>
        {actions && <RowActions actions={actions} />}
      </div>
    </article>
  );
}

/**
 * Monospaced text with a copy button.
 * @param {string} props.code - The text
 * @param {string} [props.label] - Accessible name
 */
export function CodeBlock({ code, label, className, ...rest }) {
  const t = useStrings();
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      return;
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div className={cx('cl-code', className)} {...rest}>
      <pre tabIndex={0} aria-label={label}>
        <code>{code}</code>
      </pre>
      <Button size="small" onClick={copy}>
        <span aria-live="polite">{copied ? t.copied : t.copy}</span>
      </Button>
    </div>
  );
}

const flatten = (nodes, open, depth = 1, parent = null) =>
  nodes.flatMap((node) => {
    const row = { node, depth, parent };
    return node.children?.length && open.includes(node.id) ? [row, ...flatten(node.children, open, depth + 1, node.id)] : [row];
  });

/**
 * A folder tree with full keyboard support.
 * @param {{id, label, icon, children}[]} props.nodes - Tree
 * @param {string} [props.value] - Selected id
 * @param {(id: string) => void} [props.onChange] - Receives the selected id
 * @param {string[]} [props.defaultExpanded] - Ids that start open
 * @param {string} props.label - Accessible name
 * @param {string|null} [props.defaultValue=null] - Initially selected id
 */
export function TreeView({ nodes, value, defaultValue = null, onChange, defaultExpanded = [], label, className, ...rest }) {
  const ref = useRef(null);
  const [selected, setSelected] = useControlled(value, defaultValue, onChange);
  const [open, setOpen] = useState(defaultExpanded);
  const [focused, setFocused] = useState(null);
  const rows = flatten(nodes, open);
  const cursor = rows.some((r) => r.node.id === focused) ? focused : rows.find((r) => r.node.id === selected)?.node.id ?? rows[0]?.node.id;
  const toggle = (id, next = !open.includes(id)) => setOpen(next ? [...open, id] : open.filter((o) => o !== id));
  const focus = (id) => {
    if (id == null) return;
    setFocused(id);
    ref.current.querySelector(`[data-node="${CSS.escape(id)}"]`)?.focus();
  };
  const onKeyDown = (e) => {
    const at = rows.findIndex((r) => r.node.id === cursor);
    const { node, parent } = rows[at];
    const branch = node.children?.length > 0;
    const isOpen = open.includes(node.id);
    const run = {
      ArrowDown: () => focus(rows[at + 1]?.node.id),
      ArrowUp: () => focus(rows[at - 1]?.node.id),
      Home: () => focus(rows[0].node.id),
      End: () => focus(rows.at(-1).node.id),
      ArrowRight: () => branch && (isOpen ? focus(node.children[0].id) : toggle(node.id, true)),
      ArrowLeft: () => (branch && isOpen ? toggle(node.id, false) : focus(parent)),
      Enter: () => setSelected(node.id),
      ' ': () => setSelected(node.id),
    }[e.key];
    if (!run) return;
    e.preventDefault();
    run();
  };
  return (
    <ul role="tree" aria-label={label} className={cx('cl-tree', className)} ref={ref} onKeyDown={onKeyDown} {...rest}>
      {rows.map(({ node, depth }) => {
        const branch = node.children?.length > 0;
        const isOpen = open.includes(node.id);
        return (
          <li
            key={node.id}
            role="treeitem"
            data-node={node.id}
            aria-level={depth}
            aria-selected={node.id === selected}
            aria-expanded={branch ? isOpen : undefined}
            tabIndex={node.id === cursor ? 0 : -1}
            style={{ '--cl-depth': depth - 1 }}
            onClick={() => {
              setFocused(node.id);
              setSelected(node.id);
            }}
          >
            <span
              className="cl-tree-toggle"
              onClick={(e) => {
                if (!branch) return;
                e.stopPropagation();
                toggle(node.id);
              }}
            >
              {branch && <Icon name={isOpen ? 'arrow-down' : 'arrow-right'} size={18} />}
            </span>
            <Icon name={node.icon ?? (branch ? (isOpen ? 'open-folder' : 'category') : 'media-default')} size={18} />
            {node.label}
          </li>
        );
      })}
    </ul>
  );
}

const block = (items, index) => {
  let end = index + 1;
  while (end < items.length && (items[end].depth ?? 0) > (items[index].depth ?? 0)) end += 1;
  return end;
};

/**
 * The menu editor list: drag to reorder, or use the buttons. Children move with their parent.
 * @param {{id, label, type, depth}[]} props.items - Rows; `depth` is the nesting level
 * @param {(items: object[]) => void} props.onChange - Receives the new order
 * @param {number} [props.maxDepth=0] - Deepest nesting level; 0 keeps the list flat
 * @param {(item) => ReactNode} [props.renderDetails] - Fold-out settings per row
 */
export function SortableList({ items, onChange, maxDepth = 0, renderDetails, className, ...rest }) {
  const t = useStrings();
  const list = useRef(null);
  const [drag, setDrag] = useState(null);
  const [target, setTarget] = useState(null);
  const [open, setOpen] = useState(null);

  // The first row, and any row after a move, can be at most one level deeper than the one above.
  const settle = (next) => {
    let previous = -1;
    return next.map((item) => {
      const depth = Math.min(item.depth ?? 0, previous + 1, maxDepth);
      previous = depth;
      return depth === (item.depth ?? 0) ? item : { ...item, depth };
    });
  };
  const move = (from, to) => {
    const end = block(items, from);
    if (to >= from && to <= end) return;
    const moving = items.slice(from, end);
    const others = [...items.slice(0, from), ...items.slice(end)];
    others.splice(to > from ? to - moving.length : to, 0, ...moving);
    onChange(settle(others));
  };
  const up = (i) => {
    const depth = items[i].depth ?? 0;
    let to = i - 1;
    while (to > 0 && (items[to].depth ?? 0) > depth) to -= 1;
    return to;
  };
  const shift = (i, by) => {
    const end = block(items, i);
    onChange(settle(items.map((item, n) => (n >= i && n < end ? { ...item, depth: (item.depth ?? 0) + by } : item))));
  };
  const press = (id, action, run) => {
    run();
    // Keep the focus on the moved row so the button can be pressed again.
    requestAnimationFrame(() => {
      const row = list.current?.querySelector(`[data-row="${CSS.escape(String(id))}"]`);
      (row?.querySelector(`[data-action="${action}"]:not(:disabled)`) ?? row?.querySelector('[data-action]:not(:disabled)'))?.focus();
    });
  };

  return (
    <ul className={cx('cl-sortable', className)} ref={list} {...rest}>
      {items.map((item, i) => {
        const depth = item.depth ?? 0;
        const end = block(items, i);
        const buttons = [
          ['up', 'arrow-up-alt2', t.moveUp, i === 0, () => move(i, up(i))],
          ['down', 'arrow-down-alt2', t.moveDown, end >= items.length, () => move(i, block(items, end))],
          ...(maxDepth
            ? [
                ['out', 'arrow-left-alt2', t.outdentItem, depth === 0, () => shift(i, -1)],
                ['in', 'arrow-right-alt2', t.indentItem, i === 0 || depth >= maxDepth || depth > (items[i - 1].depth ?? 0), () => shift(i, 1)],
              ]
            : []),
        ];
        return (
          <li
            key={item.id}
            data-row={item.id}
            style={{ '--cl-depth': depth }}
            className={cx(drag === i && 'is-dragging', target === i && 'is-target', target === items.length && i === items.length - 1 && 'is-target-end')}
            onDragOver={(e) => {
              if (drag === null) return;
              e.preventDefault();
              const box = e.currentTarget.getBoundingClientRect();
              setTarget(e.clientY > box.top + box.height / 2 ? i + 1 : i);
            }}
            onDrop={(e) => {
              e.preventDefault();
              if (drag !== null && target !== null) move(drag, target);
              setDrag(null);
              setTarget(null);
            }}
          >
            <div
              className="cl-sortable-row"
              draggable
              title={t.dragHandle(item.label)}
              onDragStart={(e) => {
                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData('text/plain', item.label);
                setDrag(i);
              }}
              onDragEnd={() => {
                setDrag(null);
                setTarget(null);
              }}
            >
              <strong>{item.label}</strong>
              {item.type && <span className="cl-muted">{item.type}</span>}
              <span className="cl-sortable-buttons">
                {buttons.map(([action, icon, text, disabled, run]) => (
                  <button
                    key={action}
                    type="button"
                    data-action={action}
                    disabled={disabled}
                    aria-label={`${text}: ${item.label}`}
                    title={text}
                    onClick={() => press(item.id, action, run)}
                  >
                    <Icon name={icon} size={16} />
                  </button>
                ))}
                {renderDetails && (
                  <button
                    type="button"
                    aria-expanded={open === item.id}
                    aria-label={`${t.edit}: ${item.label}`}
                    onClick={() => setOpen(open === item.id ? null : item.id)}
                  >
                    <Icon name={open === item.id ? 'arrow-up' : 'arrow-down'} />
                  </button>
                )}
              </span>
            </div>
            {renderDetails && open === item.id && <div className="cl-sortable-details">{renderDetails(item)}</div>}
          </li>
        );
      })}
    </ul>
  );
}
