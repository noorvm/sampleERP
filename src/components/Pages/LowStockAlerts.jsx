import { AlertTriangle } from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import { sortByStockStatus } from '../../utils/statusSort';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function LowStockAlerts() {
  const { products } = useErp();
  const rows = sortByStockStatus(
    products
      .filter((p) => p.qty <= p.lowStockThreshold)
      .map((p) => ({
        ...p,
        alertStatus: p.qty <= 0 ? 'Out of Stock' : 'Low Stock',
      }))
  );

  return (
    <SimplePage
      moduleName="Inventory Management"
      title="Low Stock Alerts"
      subtitle="Products at or below minimum reorder threshold requiring replenishment"
      exportName="low-stock-alerts.csv"
      kpis={[
        { label: 'Alert Items', value: rows.length, icon: AlertTriangle, color: '#d93829' },
        { label: 'Out of Stock', value: rows.filter((r) => r.qty === 0).length },
      ]}
      columns={[
        { key: 'id', label: 'SKU' },
        { key: 'name', label: 'Product Name' },
        { key: 'qty', label: 'Available', numeric: true, render: (r) => `${r.qty} ${r.unit}` },
        { key: 'lowStockThreshold', label: 'Min Threshold', numeric: true },
        { key: 'vendorName', label: 'Preferred Supplier' },
        { key: 'alertStatus', label: 'Alert', render: (r) => <StatusBadge status={r.alertStatus} /> },
      ]}
      rows={rows}
      emptyText="All products are above their low-stock thresholds."
    />
  );
}
