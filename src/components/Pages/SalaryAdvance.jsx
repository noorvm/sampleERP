import { HandCoins } from 'lucide-react';
import { formatINR } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function SalaryAdvance() {
  const rows = [
    { id: 'ADV-101', employeeId: 'EMP-1003', name: 'Rahul Krishnan', branch: 'Main Store', date: '2026-12-05', amount: 5000, recovery: '₹ 2,500 / month', status: 'Approved' },
    { id: 'ADV-102', employeeId: 'EMP-1008', name: 'Noor Mohammed', branch: 'Main Store', date: '2026-12-10', amount: 4000, recovery: '₹ 2,000 / month', status: 'Pending' },
  ];

  return (
    <SimplePage
      moduleName="Employee Management"
      title="Salary Advance"
      subtitle="Staff salary advance requests and monthly payroll recovery schedules"
      exportName="salary-advances.csv"
      kpis={[{ label: 'Total Advances', value: formatINR(rows.reduce((s, r) => s + r.amount, 0)), icon: HandCoins }]}
      columns={[
        { key: 'id', label: 'Advance #' },
        { key: 'name', label: 'Employee' },
        { key: 'branch', label: 'Branch' },
        { key: 'date', label: 'Date' },
        { key: 'amount', label: 'Advance Amount', numeric: true, render: (r) => formatINR(r.amount) },
        { key: 'recovery', label: 'Recovery Plan' },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
    />
  );
}
