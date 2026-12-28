import { History } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import { sortByPaymentStatus } from '../../utils/statusSort';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function CustomerPaymentHistory() {
  const { salesBills, filterByBranch, getBranchName } = useErp();
  const rows = sortByPaymentStatus(filterByBranch(salesBills));

  return (
    <SimplePage
      moduleName="Customer Management"
      title="Customer Payment History"
      subtitle="Track realized payments, UPI/bank settlements, and partial collections"
      exportName="customer-payment-history.csv"
      kpis={[
        { label: 'Total Transactions', value: rows.length, icon: History },
        { label: 'Paid Invoices', value: formatINR(rows.filter((r) => r.status === 'Paid').reduce((s, r) => s + r.totalAmount, 0)) },
      ]}
      columns={[
        { key: 'date', label: 'Date' },
        { key: 'id', label: 'Invoice #' },
        { key: 'customerName', label: 'Customer' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'paymentMethod', label: 'Method' },
        { key: 'totalAmount', label: 'Amount', numeric: true, render: (r) => formatINR(r.totalAmount) },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
    />
  );
}
