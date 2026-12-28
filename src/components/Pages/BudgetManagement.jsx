import { Target } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function BudgetManagement() {
  const { expenses, filterByBranch } = useErp();
  const scoped = filterByBranch(expenses);

  const budgets = [
    { id: 'B-1', category: 'Salary Expenses', allocated: 220000, actual: scoped.filter((e) => e.category === 'Salary Expenses').reduce((s, e) => s + e.amount, 0) },
    { id: 'B-2', category: 'Rent & Electricity', allocated: 25000, actual: scoped.filter((e) => e.category === 'Rent & Electricity').reduce((s, e) => s + e.amount, 0) },
    { id: 'B-3', category: 'Transport Expenses', allocated: 12000, actual: scoped.filter((e) => e.category === 'Transport Expenses').reduce((s, e) => s + e.amount, 0) },
    { id: 'B-4', category: 'Office Expenses', allocated: 10000, actual: scoped.filter((e) => e.category === 'Office Expenses').reduce((s, e) => s + e.amount, 0) },
    { id: 'B-5', category: 'Maintenance Expenses', allocated: 10000, actual: scoped.filter((e) => e.category === 'Maintenance Expenses').reduce((s, e) => s + e.amount, 0) },
  ].map((b) => ({
    ...b,
    remaining: Math.max(0, b.allocated - b.actual),
    status: b.actual > b.allocated ? 'Overdue' : 'Active',
  }));

  return (
    <SimplePage
      moduleName="Accounts & Finance"
      title="Budget Management"
      subtitle="Monthly department expense budgets vs actual utilization"
      exportName="budget-management.csv"
      kpis={[
        { label: 'Total Monthly Budget', value: formatINR(budgets.reduce((s, b) => s + b.allocated, 0)), icon: Target },
        { label: 'Actual Spend', value: formatINR(budgets.reduce((s, b) => s + b.actual, 0)) },
      ]}
      columns={[
        { key: 'category', label: 'Budget Head' },
        { key: 'allocated', label: 'Allocated', numeric: true, render: (r) => formatINR(r.allocated) },
        { key: 'actual', label: 'Actual Spend', numeric: true, render: (r) => formatINR(r.actual) },
        { key: 'remaining', label: 'Remaining', numeric: true, render: (r) => formatINR(r.remaining) },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={budgets}
    />
  );
}
