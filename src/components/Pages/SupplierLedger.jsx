import { BookOpen } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function SupplierLedger() {
  const { purchases, filterByBranch, getBranchName } = useErp();
  const rows = filterByBranch(purchases);

  return (
    <SimplePage
      moduleName="Supplier Management"
      title="Supplier Ledger"
      subtitle="Bill-by-bill supplier ledger of credits and settlements"
      exportName="supplier-ledger.csv"
      kpis={[{ label: 'Ledger Entries', value: rows.length, icon: BookOpen }]}
      columns={[
        { key: 'date', label: 'Date' },
        { key: 'invoiceNo', label: 'Bill #' },
        { key: 'vendorName', label: 'Supplier' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'totalAmount', label: 'Billed', numeric: true, render: (r) => formatINR(r.totalAmount) },
        { key: 'paidAmount', label: 'Paid', numeric: true, render: (r) => formatINR(r.paidAmount) },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
    />
  );
}
