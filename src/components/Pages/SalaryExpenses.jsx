import { Users } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function SalaryExpenses() {
  const { expenses, filterByBranch, getBranchName } = useErp();
  const rows = filterByBranch(expenses).filter((e) => e.category === 'Salary Expenses');

  return (
    <SimplePage
      moduleName="Expense Management"
      title="Salary Expenses"
      subtitle="Monthly staff payroll and wage expense bookings"
      exportName="salary-expenses.csv"
      kpis={[{ label: 'Payroll Expense', value: formatINR(rows.reduce((s, r) => s + r.amount, 0)), icon: Users }]}
      columns={[
        { key: 'id', label: 'Voucher #' },
        { key: 'date', label: 'Date' },
        { key: 'title', label: 'Narration' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'reference', label: 'Bank Batch Ref' },
        { key: 'amount', label: 'Amount', numeric: true, render: (r) => formatINR(r.amount) },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
    />
  );
}
