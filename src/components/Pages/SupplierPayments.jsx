import { Wallet } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import { sortByPaymentStatus } from '../../utils/statusSort';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function SupplierPayments() {
  const { purchases, filterByBranch, getBranchName } = useErp();
  const rows = sortByPaymentStatus(
    filterByBranch(purchases).map((p) => {
      const balance = Math.max(0, p.totalAmount - p.paidAmount);
      return {
        ...p,
        balance,
        paymentStatus: balance === 0 ? 'Paid' : p.paidAmount > 0 ? 'Partial' : 'Unpaid',
      };
    })
  );

  return (
    <SimplePage
      moduleName="Purchase Management"
      title="Supplier Payments"
      subtitle="Track supplier settlements, payment modes, and pending balances"
      exportName="supplier-payments.csv"
      kpis={[
        { label: 'Total Billed', value: formatINR(rows.reduce((s, r) => s + r.totalAmount, 0)), icon: Wallet },
        { label: 'Paid to Suppliers', value: formatINR(rows.reduce((s, r) => s + r.paidAmount, 0)) },
        { label: 'Balance Due', value: formatINR(rows.reduce((s, r) => s + r.balance, 0)) },
      ]}
      columns={[
        { key: 'id', label: 'Voucher Ref' },
        { key: 'date', label: 'Date' },
        { key: 'vendorName', label: 'Supplier' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'paymentMode', label: 'Mode' },
        { key: 'totalAmount', label: 'Bill Amount', numeric: true, render: (r) => formatINR(r.totalAmount) },
        { key: 'paidAmount', label: 'Paid', numeric: true, render: (r) => formatINR(r.paidAmount) },
        { key: 'balance', label: 'Balance', numeric: true, render: (r) => formatINR(r.balance) },
        {
          key: 'status',
          label: 'Settlement',
          render: (r) => <StatusBadge status={r.paymentStatus || (r.balance === 0 ? 'Paid' : r.paidAmount > 0 ? 'Partial' : 'Unpaid')} />,
        },
      ]}
      rows={rows}
    />
  );
}
