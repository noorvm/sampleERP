import { History } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function SupplierHistory() {
  const { purchases, filterByBranch, getBranchName } = useErp();
  const rows = filterByBranch(purchases);

  return (
    <SimplePage
      moduleName="Supplier Management"
      title="Supplier History"
      subtitle="Complete procurement timeline by supplier, item, and payment mode"
      exportName="supplier-history.csv"
      kpis={[{ label: 'Historical Transactions', value: rows.length, icon: History }]}
      columns={[
        { key: 'date', label: 'Date' },
        { key: 'vendorName', label: 'Supplier' },
        { key: 'productName', label: 'Item Supplied' },
        { key: 'qty', label: 'Qty', numeric: true, render: (r) => `${r.qty} ${r.unit}` },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'paymentMode', label: 'Payment Mode' },
        { key: 'totalAmount', label: 'Value', numeric: true, render: (r) => formatINR(r.totalAmount) },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
    />
  );
}
