import { BookOpen } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function PurchaseRegister() {
  const { purchases, filterByBranch, getBranchName } = useErp();
  const rows = filterByBranch(purchases);

  return (
    <SimplePage
      moduleName="Purchase Management"
      title="Purchase Register"
      subtitle="Complete chronological register of all branch purchases and tax input"
      exportName="purchase-register.csv"
      kpis={[
        { label: 'Registered Bills', value: rows.length, icon: BookOpen },
        { label: 'Taxable Total', value: formatINR(rows.reduce((s, r) => s + r.taxableAmount, 0)) },
        { label: 'Input Tax', value: formatINR(rows.reduce((s, r) => s + r.taxAmount, 0)) },
        { label: 'Gross Total', value: formatINR(rows.reduce((s, r) => s + r.totalAmount, 0)) },
      ]}
      columns={[
        { key: 'date', label: 'Date' },
        { key: 'invoiceNo', label: 'Bill No' },
        { key: 'vendorName', label: 'Supplier' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'hsn', label: 'HSN' },
        { key: 'taxableAmount', label: 'Taxable', numeric: true, render: (r) => formatINR(r.taxableAmount) },
        { key: 'taxAmount', label: 'GST', numeric: true, render: (r) => formatINR(r.taxAmount) },
        { key: 'totalAmount', label: 'Net Total', numeric: true, render: (r) => formatINR(r.totalAmount) },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
    />
  );
}
