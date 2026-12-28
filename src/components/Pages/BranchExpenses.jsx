import { Wallet } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';

export default function BranchExpenses() {
  const { branches, expenses } = useErp();
  const rows = branches.map((b) => {
    const list = expenses.filter((e) => e.branchId === b.id);
    return {
      id: b.id,
      branchCode: b.branchCode,
      name: b.name,
      vouchers: list.length,
      approved: list.filter((e) => e.status === 'Approved').reduce((s, x) => s + x.amount, 0),
      pending: list.filter((e) => e.status === 'Pending').reduce((s, x) => s + x.amount, 0),
      total: list.reduce((s, x) => s + x.amount, 0),
    };
  });

  return (
    <SimplePage
      moduleName="Branch Management"
      title="Branch Expenses"
      subtitle="Branch-level operating and payroll expense breakdown"
      exportName="branch-expenses.csv"
      kpis={[
        { label: 'Total Branch Spend', value: formatINR(rows.reduce((s, r) => s + r.total, 0)), icon: Wallet },
      ]}
      columns={[
        { key: 'branchCode', label: 'Code' },
        { key: 'name', label: 'Branch' },
        { key: 'vouchers', label: 'Vouchers', numeric: true },
        { key: 'approved', label: 'Approved', numeric: true, render: (r) => formatINR(r.approved) },
        { key: 'pending', label: 'Pending', numeric: true, render: (r) => formatINR(r.pending) },
        { key: 'total', label: 'Total Expenses', numeric: true, render: (r) => formatINR(r.total) },
      ]}
      rows={rows}
    />
  );
}
