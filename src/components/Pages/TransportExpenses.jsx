import { Truck } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function TransportExpenses() {
  const { expenses, filterByBranch, getBranchName } = useErp();
  const rows = filterByBranch(expenses).filter((e) => e.category === 'Transport Expenses');

  return (
    <SimplePage
      moduleName="Expense Management"
      title="Transport Expenses"
      subtitle="Delivery fleet fuel, freight, and local conveyance claims"
      exportName="transport-expenses.csv"
      kpis={[{ label: 'Transport Spend', value: formatINR(rows.reduce((s, r) => s + r.amount, 0)), icon: Truck }]}
      columns={[
        { key: 'id', label: 'ID' },
        { key: 'date', label: 'Date' },
        { key: 'title', label: 'Route / Claim' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'submittedBy', label: 'Staff' },
        { key: 'amount', label: 'Amount', numeric: true, render: (r) => formatINR(r.amount) },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
    />
  );
}
