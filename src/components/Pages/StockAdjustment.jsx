import { SlidersHorizontal } from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import { sortByStockStatus } from '../../utils/statusSort';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function StockAdjustment() {
  const { products, adjustProductStock, filterByBranch, getBranchName } = useErp();
  const rows = sortByStockStatus(filterByBranch(products));

  return (
    <SimplePage
      moduleName="Inventory Management"
      title="Stock Adjustment"
      subtitle="Adjust physical stock counts directly for shrinkage, damage, or audit corrections"
      exportName="stock-adjustment.csv"
      kpis={[{ label: 'Total SKUs', value: rows.length, icon: SlidersHorizontal }]}
      columns={[
        { key: 'id', label: 'SKU' },
        { key: 'name', label: 'Product' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'qty', label: 'Current Qty', numeric: true, render: (r) => `${r.qty} ${r.unit}` },
        {
          key: 'status',
          label: 'Level',
          render: (r) => (
            <StatusBadge status={r.qty <= 0 ? 'Out of Stock' : r.qty <= r.lowStockThreshold ? 'Low Stock' : 'In Stock'} />
          ),
        },
        {
          key: 'actions',
          label: 'Quick Adjust',
          render: (r) => (
            <div style={{ display: 'flex', gap: '6px' }}>
              <button type="button" className="pos-btn pos-btn-outline pos-btn-sm" onClick={() => adjustProductStock(r.id, -1)}>
                -1
              </button>
              <button type="button" className="pos-btn pos-btn-primary pos-btn-sm" onClick={() => adjustProductStock(r.id, 1)}>
                +1
              </button>
              <button type="button" className="pos-btn pos-btn-outline pos-btn-sm" onClick={() => adjustProductStock(r.id, 5)}>
                +5
              </button>
            </div>
          ),
        },
      ]}
      rows={rows}
    />
  );
}
