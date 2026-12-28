import { Wallet } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function ExpenseReports() {
  const { expenses } = useErp();
  const rows = expenses;

  return (
    <SimplePage
      moduleName="Reports & Analytics"
      title="Expense Reports"
      subtitle="Audit trail of operating, facility, and payroll expenses"
      exportName="expense-report.csv"
      kpis={[
        { label: 'Total Expense Vouchers', value: rows.length, icon: Wallet },
        { label: 'Total Amount', value: formatINR(rows.reduce((s, r) => s + r.amount, 0)) },
      ]}
      columns={[
        { key: 'id', label: 'ID' },
        { key: 'date', label: 'Date' },
        { key: 'title', label: 'Description' },
        { key: 'category', label: 'Category' },
        { key: 'amount', label: 'Amount', numeric: true, render: (r) => formatINR(r.amount) },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
    />
  );
}
