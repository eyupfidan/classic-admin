import { useRef, useState } from 'react';
import { useControlled, useStrings } from '../lib/hooks.js';
import { moveBetween, stepBetween, useLanes } from '../lib/lanes.js';
import { cx } from '../lib/utils.js';
import { Button } from './Button.jsx';
import { DropdownMenu } from './DropdownMenu.jsx';
import { Icon } from './Icon.jsx';
import { PostBox } from './Layout.jsx';

let created = 0;
const newId = (type) => `${type}-${Date.now().toString(36)}${++created}`;

/**
 * The Widgets screen: drag blocks into the sidebars and footers of a site, sort them and fill in their settings.
 * @param {{type, title, description, icon}[]} props.available - Kinds of widgets
 * @param {{id, title, description}[]} props.areas - Places on the site
 * @param {{[area]: {id, type, ...settings}[]}} [props.value] - Widgets per area id
 * @param {{[area]: {id, type, ...settings}[]}} [props.defaultValue] - Initial widgets when uncontrolled
 * @param {(value: {[area]: {id, type, ...settings}[]}) => void} [props.onChange] - Receives all areas
 * @param {(widget, update: (patch) => void) => ReactNode} [props.renderSettings] - Form of an open widget
 */
export function WidgetAreas({ available, areas, value, defaultValue, onChange, renderSettings, className, ...rest }) {
  const t = useStrings();
  const root = useRef(null);
  const [stored, setStored] = useControlled(value, defaultValue ?? {}, onChange);
  const [open, setOpen] = useState(null);
  const lanes = Object.fromEntries(areas.map((area) => [area.id, stored[area.id] ?? []]));
  const order = areas.map((area) => area.id);
  // Areas that are not on this screen keep their widgets.
  const save = (next) => setStored({ ...stored, ...next });
  const move = (from, to) => {
    const added = from.type && { id: newId(from.type), type: from.type };
    save(moveBetween(lanes, added ? { item: added } : from, to));
    if (added && renderSettings) setOpen(added.id);
  };
  const dnd = useLanes(move);
  const kind = (type) => available.find((item) => item.type === type);

  const press = (id, action, from, to) => {
    move(from, to);
    requestAnimationFrame(() => {
      const row = root.current?.querySelector(`[data-widget="${CSS.escape(id)}"]`);
      (row?.querySelector(`[data-action="${action}"]:not(:disabled)`) ?? row?.querySelector('button:not(:disabled)'))?.focus();
    });
  };

  return (
    <div ref={root} className={cx('cl-widgets', className)} {...rest}>
      <section>
        <h2>{t.availableWidgets}</h2>
        <p className="cl-help">{t.availableWidgetsHint}</p>
        <ul className="cl-widgets-available">
          {available.map((item) => (
            <li key={item.type}>
              <div className="cl-widget-head" {...dnd.handle({ type: item.type }, item.title)}>
                {item.icon && <Icon name={item.icon} />}
                <strong>{item.title}</strong>
                <DropdownMenu
                  placement="bottom-end"
                  label={t.addTo}
                  trigger={<Button size="small" icon="plus-alt2" aria-label={`${t.addTo}: ${item.title}`} />}
                  items={areas.map((area) => ({
                    id: area.id,
                    label: area.title,
                    onSelect: () => move({ type: item.type }, { lane: area.id, index: lanes[area.id].length }),
                  }))}
                />
              </div>
              {item.description && <p className="cl-help">{item.description}</p>}
            </li>
          ))}
        </ul>
      </section>
      <div className="cl-widgets-areas">
        {areas.map((area) => {
          const list = lanes[area.id];
          const here = dnd.target?.lane === area.id ? dnd.target.index : null;
          return (
            <PostBox key={area.id} title={area.title}>
              {area.description && <p className="cl-help">{area.description}</p>}
              <ul className={cx('cl-widgets-list', !list.length && 'is-empty', !list.length && here !== null && 'is-target')} {...dnd.lane(area.id, list.length)}>
                {!list.length && <li className="cl-widgets-hint">{t.emptyArea}</li>}
                {list.map((widget, index) => {
                  const from = { lane: area.id, index };
                  const title = kind(widget.type)?.title ?? widget.type;
                  const shown = open === widget.id;
                  return (
                    <li
                      key={widget.id}
                      data-widget={widget.id}
                      className={cx(
                        dnd.drag?.lane === area.id && dnd.drag.index === index && 'is-dragged',
                        here === index && 'is-target',
                        here === list.length && index === list.length - 1 && 'is-target-end',
                      )}
                      {...dnd.item(area.id, index)}
                    >
                      <div className="cl-widget-head" {...dnd.handle(from, title)}>
                        <strong>
                          {title}
                          {widget.title && <span>: {widget.title}</span>}
                        </strong>
                        <span className="cl-sortable-buttons">
                          {[
                            ['up', 'arrow-up-alt2', t.moveUp, -1],
                            ['down', 'arrow-down-alt2', t.moveDown, 1],
                          ].map(([action, icon, text, by]) => {
                            const to = stepBetween(lanes, order, from, by);
                            return (
                              <button key={action} type="button" data-action={action} disabled={!to} title={text} aria-label={`${text}: ${title}`} onClick={() => press(widget.id, action, from, to)}>
                                <Icon name={icon} size={16} />
                              </button>
                            );
                          })}
                          <button type="button" aria-expanded={shown} aria-label={`${t.edit}: ${title}`} onClick={() => setOpen(shown ? null : widget.id)}>
                            <Icon name={shown ? 'arrow-up' : 'arrow-down'} />
                          </button>
                        </span>
                      </div>
                      {shown && (
                        <div className="cl-widget-settings">
                          {renderSettings?.(widget, (patch) =>
                            save({ [area.id]: list.map((w) => (w.id === widget.id ? { ...w, ...patch } : w)) }),
                          )}
                          <p>
                            <Button variant="link-danger" onClick={() => save({ [area.id]: list.filter((w) => w.id !== widget.id) })}>
                              {t.remove}
                            </Button>{' '}
                            |{' '}
                            <Button variant="link" onClick={() => setOpen(null)}>
                              {t.done}
                            </Button>
                          </p>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </PostBox>
          );
        })}
      </div>
    </div>
  );
}
