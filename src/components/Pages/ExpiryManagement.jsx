import { CalendarClock } from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function ExpiryManagement() {
  const { products, filterByBranch, getBranchName } = useErp();
  const rows = filterByBranch(products)
    .filter((p) => p.expiryDate && p.expiryDate !== 'N/A')
    .map((p) => ({
      ...p,
      status: p.expiryDate <= '2026-12-31' ? 'Due' : 'Active',
    }));

  return (
    <SimplePage
      moduleName="Inventory Management"
      title="Expiry Management"
      subtitle="Monitor shelf-life and upcoming batch expirations for consumables & dairy"
      exportName="expiry-management.csv"
      kpis={[{ label: 'Perishable Batches', value: rows.length, icon: CalendarClock }]}
      columns={[
        { key: 'batchNo', label: 'Batch No' },
        { key: 'name', label: 'Product' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'qty', label: 'Qty', numeric: true, render: (r) => `${r.qty} ${r.unit}` },
        { key: 'expiryDate', label: 'Expiry Date' },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
    />
  );
}
