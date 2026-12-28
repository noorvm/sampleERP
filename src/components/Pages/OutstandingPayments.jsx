import { AlertTriangle } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function OutstandingPayments() {
  const { suppliers, filterByBranch, getBranchName } = useErp();
  const rows = filterByBranch(suppliers)
    .map((s) => ({
      ...s,
      due: Math.max(0, s.openingBalance + s.totalPurchases - s.paidAmount),
    }))
    .filter((s) => s.due > 0);

  return (
    <SimplePage
      moduleName="Supplier Management"
      title="Outstanding Payments"
      subtitle="Unpaid vendor balances awaiting payment release"
      exportName="supplier-outstanding-payments.csv"
      kpis={[
        { label: 'Vendors With Dues', value: rows.length, icon: AlertTriangle },
        { label: 'Total Outstanding', value: formatINR(rows.reduce((s, r) => s + r.due, 0)) },
      ]}
      columns={[
        { key: 'id', label: 'Vendor ID' },
        { key: 'name', label: 'Supplier' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'creditDays', label: 'Credit Term', render: (r) => `${r.creditDays} Days` },
        { key: 'due', label: 'Amount Due', numeric: true, render: (r) => formatINR(r.due) },
        { key: 'status', label: 'Status', render: () => <StatusBadge status="Due" /> },
      ]}
      rows={rows}
    />
  );
}
