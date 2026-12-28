import { Wrench } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function MaintenanceExpenses() {
  const { expenses, filterByBranch, getBranchName } = useErp();
  const rows = filterByBranch(expenses).filter((e) => e.category === 'Maintenance Expenses');

  return (
    <SimplePage
      moduleName="Expense Management"
      title="Maintenance Expenses"
      subtitle="AC servicing, POS counter repairs, and showroom upkeep"
      exportName="maintenance-expenses.csv"
      kpis={[{ label: 'Maintenance Spend', value: formatINR(rows.reduce((s, r) => s + r.amount, 0)), icon: Wrench }]}
      columns={[
        { key: 'id', label: 'ID' },
        { key: 'date', label: 'Date' },
        { key: 'title', label: 'Service Work' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'amount', label: 'Amount', numeric: true, render: (r) => formatINR(r.amount) },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
    />
  );
}
