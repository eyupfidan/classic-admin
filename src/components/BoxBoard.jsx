import { useRef } from 'react';
import { useControlled, useStrings } from '../lib/hooks.js';
import { moveBetween, stepBetween, useLanes } from '../lib/lanes.js';
import { cx } from '../lib/utils.js';
import { Icon } from './Icon.jsx';
import { PostBox } from './Layout.jsx';

/** Fits a stored layout to the boxes that exist now: unknown ids go, new boxes join the shortest column. */
export function arrange(boxes, layout, count) {
  const ids = boxes.map((box) => box.id);
  const columns = Array.from({ length: count }, () => []);
  const placed = new Set();
  (layout?.columns ?? []).forEach((column, i) => {
    for (const id of column) {
      if (!ids.includes(id) || placed.has(id)) continue;
      placed.add(id);
      columns[Math.min(i, count - 1)].push(id);
    }
  });
  for (const id of ids) {
    if (placed.has(id)) continue;
    columns.reduce((shortest, column) => (column.length < shortest.length ? column : shortest)).push(id);
  }
  return { columns, closed: layout?.closed ?? [], hidden: layout?.hidden ?? [] };
}

/**
 * Boxes that people arrange themselves, as on the dashboard: drag them, move them with the arrows, fold them.
 * Store the layout per user and pass it back in. Hide boxes through `layout.hidden`, e.g. from `ScreenMeta`.
 * @param {{id, title, content, footer}[]} props.boxes - All boxes
 * @param {{columns, closed, hidden}} [props.layout] - Ids per column, folded ids and hidden ids
 * @param {{columns, closed, hidden}} [props.defaultLayout] - Initial layout when uncontrolled
 * @param {(layout: {columns, closed, hidden}) => void} [props.onChange] - Receives the new layout
 * @param {number} [props.columns=2] - Number of columns on wide screens
 */
export function BoxBoard({ boxes, layout, defaultLayout, onChange, columns = 2, className, style, ...rest }) {
  const t = useStrings();
  const root = useRef(null);
  const [stored, setStored] = useControlled(layout, defaultLayout, onChange);
  const now = arrange(boxes, stored, columns);
  const lanes = { ...now.columns };
  const order = Object.keys(lanes);
  const move = (from, to) => setStored({ ...now, columns: Object.values(moveBetween(lanes, from, to)) });
  const dnd = useLanes(move);

  const step = (lane, index, by) => {
    // Hidden boxes keep their place, but a move always passes the next visible one.
    let to = stepBetween(lanes, order, { lane, index }, by);
    while (to && to.lane === lane) {
      const passed = lanes[lane][by < 0 ? to.index : to.index - 1];
      if (!now.hidden.includes(passed)) break;
      const next = by < 0 ? to.index - 1 : to.index + 1;
      to = next < 0 || next > lanes[lane].length ? stepBetween(lanes, order, { lane, index: by < 0 ? 0 : lanes[lane].length - 1 }, by) : { lane, index: next };
    }
    return to;
  };
  const press = (id, action, to, from) => {
    move(from, to);
    requestAnimationFrame(() => {
      const box = root.current?.querySelector(`[data-box="${CSS.escape(id)}"]`);
      (box?.querySelector(`[data-action="${action}"]:not(:disabled)`) ?? box?.querySelector('[data-action]:not(:disabled)'))?.focus();
    });
  };

  return (
    <div ref={root} className={cx('cl-board', dnd.drag && 'is-dragging', className)} style={{ '--cl-columns': columns, ...style }} {...rest}>
      {order.map((lane) => {
        const shown = lanes[lane].filter((id) => !now.hidden.includes(id));
        const here = dnd.target?.lane === lane ? dnd.target.index : null;
        return (
          <div key={lane} className={cx('cl-board-column', !shown.length && 'is-empty', !shown.length && here !== null && 'is-target')} {...dnd.lane(lane, lanes[lane].length)}>
            {!shown.length && <p>{t.dropBoxes}</p>}
            {lanes[lane].map((id, index) => {
              if (now.hidden.includes(id)) return null;
              const box = boxes.find((b) => b.id === id);
              const from = { lane, index };
              return (
                <div
                  key={id}
                  data-box={id}
                  className={cx(
                    'cl-board-box',
                    dnd.drag?.lane === lane && dnd.drag.index === index && 'is-dragged',
                    here === index && 'is-target',
                    here === lanes[lane].length && id === shown.at(-1) && 'is-target-end',
                  )}
                  {...dnd.item(lane, index)}
                >
                  <PostBox
                    title={box.title}
                    footer={box.footer}
                    open={!now.closed.includes(id)}
                    onToggle={(open) => setStored({ ...now, closed: open ? now.closed.filter((c) => c !== id) : [...now.closed, id] })}
                    headerProps={dnd.handle(from, box.title)}
                    tools={
                      <>
                        {[
                          ['up', 'arrow-up-alt2', t.moveUp, -1],
                          ['down', 'arrow-down-alt2', t.moveDown, 1],
                        ].map(([action, icon, text, by]) => {
                          const to = step(lane, index, by);
                          return (
                            <button key={action} type="button" data-action={action} disabled={!to} title={text} aria-label={`${text}: ${box.title}`} onClick={() => press(id, action, to, from)}>
                              <Icon name={icon} size={16} />
                            </button>
                          );
                        })}
                        <span className="cl-drag-handle" title={t.dragHandle(box.title)}>
                          <Icon name="move" size={16} />
                        </span>
                      </>
                    }
                  >
                    {box.content}
                  </PostBox>
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
