import { useId, useMemo, useState } from 'react';
import { useControlled, useStrings } from '../lib/hooks.js';
import { cx } from '../lib/utils.js';
import { Button } from './Button.jsx';
import { Icon } from './Icon.jsx';
import { Select } from './Inputs.jsx';
import { Pagination } from './Navigation.jsx';

/**
 * The small text links under a row title.
 * @param {{label, onClick, href, danger}[]} props.actions - Links
 */
export function RowActions({ actions, className, ...rest }) {
  return (
    <div className={cx('cl-row-actions', className)} {...rest}>
      {actions.map(({ label, danger, ...action }) => (
        <Button key={label} variant={danger ? 'link-danger' : 'link'} {...action}>
          {label}
        </Button>
      ))}
    </div>
  );
}

/**
 * The striped admin table with sorting, selection, bulk actions, row actions and paging.
 * On phones only the title column stays; the rest opens per row.
 * @param {{key, label, render, sortable, sortValue, width, align}[]} props.columns - Columns; the first one is the title column
 * @param {object[]} props.rows - Data
 * @param {string} [props.rowKey='id'] - Property that identifies a row
 * @param {(row) => object[]} [props.rowActions] - Links under the title, see `RowActions`
 * @param {{value, label}[]} [props.bulkActions] - Turns on checkboxes and the bulk menu
 * @param {(action: string, keys: any[]) => void} [props.onBulkAction] - Runs a bulk action
 * @param {{key, dir}} [props.defaultSort] - Initial order; `dir` is `asc` or `desc`
 * @param {number} [props.pageSize] - Rows per page
 * @param {ReactNode} [props.toolbar] - Extra controls next to the bulk menu
 * @param {ReactNode} [props.empty] - Shown when there are no rows
 * @param {any[]} [props.selected] - Controls the checked rows
 * @param {(keys: any[]) => void} [props.onSelect] - Receives the keys of the checked rows
 * @param {{key, dir}|null} [props.sort] - Controls the order
 * @param {(sort: {key, dir}) => void} [props.onSort] - Receives the new order
 * @param {string} [props.label] - Accessible name of the table
 */
export function ListTable({
  columns,
  rows,
  rowKey = 'id',
  rowActions,
  bulkActions,
  onBulkAction,
  selected: selectedProp,
  onSelect,
  sort: sortProp,
  defaultSort = null,
  onSort,
  pageSize = Infinity,
  toolbar,
  empty,
  label,
  className,
  ...rest
}) {
  const t = useStrings();
  const base = useId();
  const [picked, setPicked] = useControlled(selectedProp, [], onSelect);
  const [sort, setSort] = useControlled(sortProp, defaultSort, onSort);
  const [page, setPage] = useState(1);
  const [bulk, setBulk] = useState('');
  const [expanded, setExpanded] = useState([]);

  const sorted = useMemo(() => {
    const column = columns.find((c) => c.key === sort?.key);
    if (!column) return rows;
    const read = column.sortValue ?? ((row) => row[column.key]);
    const compare = new Intl.Collator(t.code, { numeric: true }).compare;
    const sign = sort.dir === 'desc' ? -1 : 1;
    return [...rows].sort((x, y) => {
      const a = read(x);
      const b = read(y);
      if (a == null || b == null) return (a == null) - (b == null);
      return sign * (typeof a === 'string' ? compare(a, b) : a - b);
    });
  }, [rows, columns, sort, t.code]);

  const pages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const at = Math.min(page, pages);
  const shown = Number.isFinite(pageSize) ? sorted.slice((at - 1) * pageSize, at * pageSize) : sorted;
  const keys = shown.map((row) => row[rowKey]);
  // Rows that were filtered out or deleted must not stay in a bulk action.
  const live = picked.filter((key) => keys.includes(key));
  const all = keys.length > 0 && live.length === keys.length;
  const selectable = Boolean(bulkActions);
  const titleOf = (row) => String(row[columns[0].key] ?? row[rowKey]);

  const header = (where) => (
    <tr>
      {selectable && (
        <td className="cl-check-column">
          <input
            type="checkbox"
            className="cl-checkbox"
            aria-label={t.selectAll}
            checked={all}
            ref={(el) => {
              if (el) el.indeterminate = live.length > 0 && !all;
            }}
            onChange={() => setPicked(all ? [] : keys)}
          />
        </td>
      )}
      {columns.map((column) => {
        const dir = sort?.key === column.key ? sort.dir : null;
        return (
          <th
            key={column.key}
            scope="col"
            style={{ width: column.width, textAlign: column.align }}
            aria-sort={dir ? (dir === 'asc' ? 'ascending' : 'descending') : undefined}
          >
            {column.sortable && where === 'head' ? (
              <button type="button" className={cx('cl-sort', dir && `is-${dir}`)} onClick={() => setSort({ key: column.key, dir: dir === 'asc' ? 'desc' : 'asc' })}>
                {column.label}
                <span aria-hidden="true">
                  <Icon name="arrow-up" size={14} />
                  <Icon name="arrow-down" size={14} />
                </span>
              </button>
            ) : (
              column.label
            )}
          </th>
        );
      })}
    </tr>
  );

  return (
    <div className={cx('cl-list', className)} {...rest}>
      {(selectable || toolbar || Number.isFinite(pageSize)) && (
        <div className="cl-tablenav">
          {selectable && (
            <div className="cl-tablenav-bulk">
              <Select aria-label={t.bulkActions} placeholder={t.bulkActions} value={bulk} onChange={setBulk} options={bulkActions} />
              <Button
                disabled={!bulk || !live.length}
                onClick={() => {
                  onBulkAction?.(bulk, live);
                  setPicked([]);
                  setBulk('');
                }}
              >
                {t.apply}
              </Button>
            </div>
          )}
          {toolbar}
          <Pagination page={at} pages={pages} total={sorted.length} onChange={setPage} />
        </div>
      )}
      <table className="cl-table is-striped" aria-label={label}>
        <thead>{header('head')}</thead>
        <tbody>
          {shown.map((row) => {
            const key = row[rowKey];
            const open = expanded.includes(key);
            return (
              <tr key={key} className={cx(open && 'is-expanded', live.includes(key) && 'is-selected')}>
                {selectable && (
                  <th scope="row" className="cl-check-column">
                    <input
                      type="checkbox"
                      className="cl-checkbox"
                      aria-label={t.selectRow(titleOf(row))}
                      checked={live.includes(key)}
                      onChange={(e) => setPicked(e.target.checked ? [...live, key] : live.filter((k) => k !== key))}
                    />
                  </th>
                )}
                {columns.map((column, i) => (
                  <td key={column.key} data-label={column.label} style={{ textAlign: column.align }} id={i ? undefined : `${base}-${key}`}>
                    {column.render ? column.render(row) : row[column.key]}
                    {i === 0 && rowActions && <RowActions actions={rowActions(row)} />}
                    {i === 0 && columns.length > 1 && (
                      <button
                        type="button"
                        className="cl-row-toggle"
                        aria-expanded={open}
                        aria-label={t.showDetails}
                        aria-describedby={`${base}-${key}`}
                        onClick={() => setExpanded(open ? expanded.filter((k) => k !== key) : [...expanded, key])}
                      >
                        <Icon name={open ? 'arrow-up' : 'arrow-down'} />
                      </button>
                    )}
                  </td>
                ))}
              </tr>
            );
          })}
          {!shown.length && (
            <tr className="cl-no-items">
              <td colSpan={columns.length + (selectable ? 1 : 0)}>{empty ?? t.noItems}</td>
            </tr>
          )}
        </tbody>
        {selectable && shown.length > 9 && <tfoot>{header('foot')}</tfoot>}
      </table>
    </div>
  );
}
