import { Briefcase } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function OfficeExpenses() {
  const { expenses, filterByBranch, getBranchName } = useErp();
  const rows = filterByBranch(expenses).filter((e) => e.category === 'Office Expenses');

  return (
    <SimplePage
      moduleName="Expense Management"
      title="Office Expenses"
      subtitle="Stationery, thermal billing rolls, and branch counter supplies"
      exportName="office-expenses.csv"
      kpis={[{ label: 'Office Spend', value: formatINR(rows.reduce((s, r) => s + r.amount, 0)), icon: Briefcase }]}
      columns={[
        { key: 'id', label: 'ID' },
        { key: 'date', label: 'Date' },
        { key: 'title', label: 'Description' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'paymentMode', label: 'Mode' },
        { key: 'amount', label: 'Amount', numeric: true, render: (r) => formatINR(r.amount) },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
    />
  );
}
