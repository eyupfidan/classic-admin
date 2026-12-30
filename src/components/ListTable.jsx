import { Fragment, useId, useMemo, useRef, useState } from 'react';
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

const BULK_EDIT = 'cl-bulk-edit';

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
 * @param {(row, close: () => void) => ReactNode} [props.quickEdit] - Adds "Quick Edit" to every row; return a `QuickEdit` form
 * @param {(rows, close: () => void) => ReactNode} [props.bulkEdit] - Adds "Edit" to the bulk menu; return a `QuickEdit` form
 * @param {(row) => 'active'|'warning'|undefined} [props.rowTone] - Highlights a row, e.g. an active plugin
 * @param {(row) => ReactNode} [props.rowNotice] - Message under a row, e.g. an available update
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
  quickEdit,
  bulkEdit,
  rowTone,
  rowNotice,
  className,
  ...rest
}) {
  const t = useStrings();
  const base = useId();
  const body = useRef(null);
  const [editing, setEditing] = useState(null);
  const [bulkRows, setBulkRows] = useState(null);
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
  const selectable = Boolean(bulkActions || bulkEdit);
  const span = columns.length + (selectable ? 1 : 0);
  const bulkOptions = [...(bulkEdit ? [{ value: BULK_EDIT, label: t.edit }] : []), ...(bulkActions ?? [])];
  const closeQuickEdit = (key) => {
    setEditing(null);
    requestAnimationFrame(() => body.current?.querySelector(`[data-key="${CSS.escape(String(key))}"] .cl-row-actions button`)?.focus());
  };
  const closeBulkEdit = () => {
    setBulkRows(null);
    setPicked([]);
  };
  const actionsOf = (row) => {
    const actions = rowActions?.(row) ?? [];
    if (!quickEdit) return actions;
    return [...actions.slice(0, 1), { label: t.quickEdit, onClick: () => setEditing(row[rowKey]) }, ...actions.slice(1)];
  };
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
              <button
                type="button"
                className={cx('cl-sort', dir && `is-${dir}`)}
                onClick={() => setSort({ key: column.key, dir: dir === 'asc' ? 'desc' : 'asc' })}
              >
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
              <Select aria-label={t.bulkActions} placeholder={t.bulkActions} value={bulk} onChange={setBulk} options={bulkOptions} />
              <Button
                disabled={!bulk || !live.length}
                onClick={() => {
                  if (bulk === BULK_EDIT) setBulkRows(live);
                  else {
                    onBulkAction?.(bulk, live);
                    setPicked([]);
                  }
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
        <tbody ref={body}>
          {bulkRows && (
            <tr className="cl-row-form">
              <td colSpan={span}>
                {bulkEdit(
                  rows.filter((row) => bulkRows.includes(row[rowKey])),
                  closeBulkEdit,
                )}
              </td>
            </tr>
          )}
          {shown.map((row) => {
            const key = row[rowKey];
            const open = expanded.includes(key);
            if (quickEdit && editing === key) {
              return (
                <tr key={key} className="cl-row-form">
                  <td colSpan={span}>{quickEdit(row, () => closeQuickEdit(key))}</td>
                </tr>
              );
            }
            const tone = rowTone?.(row);
            const notice = rowNotice?.(row);
            return (
              <Fragment key={key}>
                <tr data-key={key} className={cx(open && 'is-expanded', live.includes(key) && 'is-selected', tone && `is-${tone}`)}>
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
                      {i === 0 && (rowActions || quickEdit) && <RowActions actions={actionsOf(row)} />}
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
                {notice && (
                  <>
                    <tr className={cx('cl-row-notice', tone && `is-${tone}`)}>
                      <td colSpan={span}>{notice}</td>
                    </tr>
                    {/* Keeps the stripes in step. */}
                    <tr hidden />
                  </>
                )}
              </Fragment>
            );
          })}
          {!shown.length && (
            <tr className="cl-no-items">
              <td colSpan={span}>{empty ?? t.noItems}</td>
            </tr>
          )}
        </tbody>
        {selectable && shown.length > 9 && <tfoot>{header('foot')}</tfoot>}
      </table>
    </div>
  );
}
