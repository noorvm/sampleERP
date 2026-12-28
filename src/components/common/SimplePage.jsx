import { useMemo, useState } from 'react';
import { Download, Printer, Search } from 'lucide-react';
import { useErp } from '../../context/ErpContext';

export function exportCsv(filename, columns, rows) {
  const header = columns.map((c) => `"${c.label}"`).join(',');
  const lines = rows.map((row) =>
    columns
      .map((c) => {
        const raw = typeof c.exportValue === 'function' ? c.exportValue(row) : row[c.key];
        return `"${String(raw ?? '').replace(/"/g, '""')}"`;
      })
      .join(',')
  );
  const blob = new Blob([[header, ...lines].join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export default function SimplePage({
  moduleName,
  title,
  subtitle,
  kpis = [],
  columns = [],
  rows = [],
  searchKeys = [],
  filterField,
  filterLabel = 'All',
  filterOptions = [],
  headerActions,
  topSection,
  bottomSection,
  cardTitle,
  renderFooter,
  exportName = 'erp-report.csv',
  emptyText = 'No matching records found.',
}) {
  const { branches } = useErp();
  const [search, setSearch] = useState('');
  const [filterVal, setFilterVal] = useState('ALL');

  const storeText = branches?.[0]?.name || 'Main Store';

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((row) => {
      const matchesFilter =
        !filterField || filterVal === 'ALL' || String(row[filterField]) === filterVal;
      if (!matchesFilter) return false;
      if (!q) return true;

      const keysToCheck = searchKeys.length > 0 ? searchKeys : Object.keys(row);
      return keysToCheck.some((k) =>
        String(row[k] ?? '')
          .toLowerCase()
          .includes(q)
      );
    });
  }, [rows, search, filterField, filterVal, searchKeys]);

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <div className="page-eyebrow">
            {moduleName} • {storeText}
          </div>
          <h1 className="page-title">{title}</h1>
          {subtitle && <p className="page-subtitle">{subtitle}</p>}
        </div>

        <div className="page-actions">
          {headerActions}
          {columns.length > 0 && (
            <>
              <button
                type="button"
                className="pos-btn pos-btn-outline pos-btn-sm"
                onClick={() => exportCsv(exportName, columns, filteredRows)}
              >
                <Download size={14} />
                <span>Export CSV</span>
              </button>
              <button
                type="button"
                className="pos-btn pos-btn-outline pos-btn-sm"
                onClick={() => window.print()}
              >
                <Printer size={14} />
                <span>Print</span>
              </button>
            </>
          )}
        </div>
      </div>

      {kpis.length > 0 && (
        <div className="kpi-grid">
          {kpis.map((kpi) => {
            const Icon = kpi.icon;
            return (
              <div key={kpi.label} className="pos-card">
                <div className="kpi-card-top">
                  <span className="kpi-label">{kpi.label}</span>
                  {Icon && <Icon size={16} color={kpi.color || '#1d64b8'} />}
                </div>
                <div className="kpi-value tabular-nums">{kpi.value}</div>
                {kpi.note && <div className="kpi-note">{kpi.note}</div>}
              </div>
            );
          })}
        </div>
      )}

      {topSection}

      {columns.length > 0 && (
        <div className="pos-card page-table-card">
          <div className="card-header">
            <div>
              <div className="card-title">{cardTitle || `${title} Records`}</div>
              <div className="card-subtitle">
                Showing {filteredRows.length} of {rows.length} entries
              </div>
            </div>

            <div className="toolbar-row">
              <div className="search-box">
                <Search size={14} className="search-box-icon" />
                <input
                  type="text"
                  className="pos-input"
                  placeholder="Search records..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              {filterField && filterOptions.length > 0 && (
                <select
                  className="pos-select"
                  style={{ width: 'auto', minWidth: '150px' }}
                  value={filterVal}
                  onChange={(e) => setFilterVal(e.target.value)}
                >
                  <option value="ALL">{filterLabel}</option>
                  {filterOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          <div className="table-wrap">
            <table className="pos-table">
              <thead>
                <tr>
                  {columns.map((col) => (
                    <th key={col.key}>{col.label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredRows.length === 0 ? (
                  <tr>
                    <td colSpan={columns.length} style={{ textAlign: 'center', padding: '28px', color: '#64748b' }}>
                      {emptyText}
                    </td>
                  </tr>
                ) : (
                  filteredRows.map((row, idx) => (
                    <tr key={row.id || idx}>
                      {columns.map((col) => (
                        <td key={col.key} className={col.numeric ? 'tabular-nums' : ''}>
                          {col.render ? col.render(row) : row[col.key]}
                        </td>
                      ))}
                    </tr>
                  ))
                )}
              </tbody>
              {renderFooter && filteredRows.length > 0 && (
                <tfoot>{renderFooter(filteredRows)}</tfoot>
              )}
            </table>
          </div>
        </div>
      )}

      {bottomSection}
    </div>
  );
}
