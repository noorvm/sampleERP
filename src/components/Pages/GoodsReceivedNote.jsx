import { PackageCheck } from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function GoodsReceivedNote() {
  const { purchases, filterByBranch, getBranchName } = useErp();
  const rows = filterByBranch(purchases);

  return (
    <SimplePage
      moduleName="Purchase Management"
      title="Goods Received Note (GRN)"
      subtitle="Warehouse inward receipt confirmation against purchase orders"
      exportName="goods-received-notes.csv"
      kpis={[
        { label: 'GRN Receipts', value: rows.length, icon: PackageCheck },
        { label: 'Total Units Received', value: rows.reduce((s, r) => s + r.qty, 0) },
      ]}
      columns={[
        { key: 'grnNumber', label: 'GRN Number' },
        { key: 'poNumber', label: 'PO Ref' },
        { key: 'date', label: 'Received Date' },
        { key: 'vendorName', label: 'Supplier' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'productName', label: 'Item Received' },
        { key: 'qty', label: 'Qty', numeric: true, render: (r) => `${r.qty} ${r.unit}` },
        { key: 'status', label: 'Inspection', render: (r) => <StatusBadge status={r.status === 'Approved' ? 'Verified' : r.status} /> },
      ]}
      rows={rows}
    />
  );
}
