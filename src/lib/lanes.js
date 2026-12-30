import { useState } from 'react';

/** Moves one entry between or inside lists. `from.item` adds an entry that is not in a list yet. */
export function moveBetween(lanes, from, to) {
  const next = Object.fromEntries(Object.entries(lanes).map(([id, list]) => [id, [...list]]));
  const [item] = from.lane === undefined ? [from.item] : next[from.lane].splice(from.index, 1);
  const shift = from.lane === to.lane && from.index < to.index ? 1 : 0;
  next[to.lane].splice(to.index - shift, 0, item);
  return next;
}

/** One step up or down; at the end of a list the entry goes to the next list. Null when there is no place to go. */
export function stepBetween(lanes, order, { lane, index }, by) {
  if (by < 0 && index > 0) return { lane, index: index - 1 };
  if (by > 0 && index < lanes[lane].length - 1) return { lane, index: index + 2 };
  const neighbor = order[order.indexOf(lane) + by];
  return neighbor === undefined ? null : { lane: neighbor, index: by < 0 ? lanes[neighbor].length : 0 };
}

/** Native drag and drop between several lists. Every action also needs a button for keyboard and touch. */
export function useLanes(onMove) {
  const [drag, setDrag] = useState(null);
  const [target, setTarget] = useState(null);
  const end = () => {
    setDrag(null);
    setTarget(null);
  };
  const aim = (lane, index) => setTarget((old) => (old?.lane === lane && old.index === index ? old : { lane, index }));
  const over = (e) => {
    if (!drag) return false;
    e.preventDefault();
    e.stopPropagation();
    return true;
  };
  return {
    drag,
    target,
    handle: (from, text) => ({
      draggable: true,
      onDragStart: (e) => {
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', text);
        // Changing the page during `dragstart` makes Chrome cancel the drag.
        setTimeout(() => setDrag(from));
      },
      onDragEnd: end,
    }),
    item: (lane, index) => ({
      onDragOver: (e) => {
        if (!over(e)) return;
        const box = e.currentTarget.getBoundingClientRect();
        aim(lane, e.clientY > box.top + box.height / 2 ? index + 1 : index);
      },
    }),
    lane: (lane, length) => ({
      onDragOver: (e) => over(e) && aim(lane, length),
      onDrop: (e) => {
        if (!over(e)) return;
        if (target) onMove(drag, target);
        end();
      },
    }),
  };
}
