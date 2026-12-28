import { Package } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import { sortByStockStatus } from '../../utils/statusSort';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function StockReports() {
  const { products } = useErp();
  const rows = sortByStockStatus(
    products.map((p) => ({
      ...p,
      stockVal: p.purchasedPrice * p.qty,
      status: p.qty <= 0 ? 'Out of Stock' : p.qty <= p.lowStockThreshold ? 'Low Stock' : 'In Stock',
    }))
  );

  return (
    <SimplePage
      moduleName="Reports & Analytics"
      title="Stock Reports"
      subtitle="Complete stock holding, cost value, and reorder status report"
      exportName="stock-report.csv"
      kpis={[
        { label: 'Total SKUs', value: rows.length, icon: Package },
        { label: 'Total Valuation', value: formatINR(rows.reduce((s, r) => s + r.stockVal, 0)) },
      ]}
      columns={[
        { key: 'id', label: 'SKU' },
        { key: 'name', label: 'Product' },
        { key: 'category', label: 'Category' },
        { key: 'qty', label: 'Qty', numeric: true, render: (r) => `${r.qty} ${r.unit}` },
        { key: 'stockVal', label: 'Cost Value', numeric: true, render: (r) => formatINR(r.stockVal) },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
    />
  );
}
