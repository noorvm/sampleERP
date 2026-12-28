import { CheckCircle2 } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import { sortByPaymentStatus } from '../../utils/statusSort';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function PaymentReconciliation() {
  const { salesBills, filterByBranch, getBranchName } = useErp();
  const rows = sortByPaymentStatus(filterByBranch(salesBills)).map((b) => ({
    id: b.id,
    date: b.date,
    party: b.customerName,
    branchId: b.branchId,
    method: b.paymentMethod,
    amount: b.totalAmount,
    status: b.status === 'Paid' ? 'Matched' : 'Pending',
  }));

  return (
    <SimplePage
      moduleName="Banking & Payments"
      title="Payment Reconciliation"
      subtitle="Verify invoice receipts against bank, UPI, and card settlement logs"
      exportName="payment-reconciliation.csv"
      kpis={[
        { label: 'Matched Payments', value: rows.filter((r) => r.status === 'Matched').length, icon: CheckCircle2 },
        { label: 'Awaiting Settlement', value: rows.filter((r) => r.status === 'Pending').length },
      ]}
      columns={[
        { key: 'id', label: 'Invoice #' },
        { key: 'date', label: 'Date' },
        { key: 'party', label: 'Customer' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'method', label: 'Payment Mode' },
        { key: 'amount', label: 'Amount', numeric: true, render: (r) => formatINR(r.amount) },
        { key: 'status', label: 'Reconciliation', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
    />
  );
}
