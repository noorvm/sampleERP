import { BookOpen } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import { sortByPaymentStatus } from '../../utils/statusSort';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function CustomerLedger() {
  const { salesBills, filterByBranch, getBranchName } = useErp();
  const rows = sortByPaymentStatus(filterByBranch(salesBills));

  return (
    <SimplePage
      moduleName="Customer Management"
      title="Customer Ledger"
      subtitle="Customer-wise billing and realization history"
      exportName="customer-ledger.csv"
      kpis={[
        { label: 'Billed Entries', value: rows.length, icon: BookOpen },
        { label: 'Total Billed', value: formatINR(rows.reduce((s, b) => s + b.totalAmount, 0)) },
      ]}
      columns={[
        { key: 'date', label: 'Date' },
        { key: 'id', label: 'Invoice #' },
        { key: 'customerName', label: 'Customer' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'paymentMethod', label: 'Mode' },
        { key: 'totalAmount', label: 'Debit (Billed)', numeric: true, render: (r) => formatINR(r.totalAmount) },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
    />
  );
}
