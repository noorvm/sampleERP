import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Plus } from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import { sortByStockStatus } from '../../utils/statusSort';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function LowStockAlerts() {
  const navigate = useNavigate();
  const { products, filterByBranch } = useErp();
  const scoped = filterByBranch(products);
  const rows = sortByStockStatus(
    scoped
      .filter((p) => Number(p.qty) <= Number(p.lowStockThreshold || 0))
      .map((p) => ({
        ...p,
        alertStatus: Number(p.qty) <= 0 ? 'Out of Stock' : 'Low Stock',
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
        { label: 'Out of Stock', value: rows.filter((r) => Number(r.qty) <= 0).length },
      ]}
      columns={[
        { key: 'id', label: 'SKU' },
        { key: 'name', label: 'Product Name' },
        { key: 'qty', label: 'Available', numeric: true, render: (r) => `${r.qty} ${r.unit}` },
        { key: 'lowStockThreshold', label: 'Min Threshold', numeric: true },
        { key: 'vendorName', label: 'Preferred Supplier' },
        { key: 'alertStatus', label: 'Alert', render: (r) => <StatusBadge status={r.alertStatus} /> },
        {
          key: 'action',
          label: 'Action',
          render: (r) => (
            <button
              type="button"
              className="pos-btn pos-btn-primary pos-btn-sm"
              onClick={() =>
                navigate('/inventory/stock-entry', {
                  state: { openProductId: r.id },
                })
              }
            >
              <Plus size={13} />
              Add Stock
            </button>
          ),
        },
      ]}
      rows={rows}
      emptyText="All products are above their low-stock thresholds."
    />
  );
}
