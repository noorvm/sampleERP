import { Tags } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';

export default function ExpenseCategories() {
  const { expenses } = useErp();
  const rows = Object.values(
    expenses.reduce((acc, e) => {
      if (!acc[e.category]) {
        acc[e.category] = { id: e.category, category: e.category, count: 0, total: 0 };
      }
      acc[e.category].count += 1;
      acc[e.category].total += e.amount;
      return acc;
    }, {})
  );

  return (
    <SimplePage
      moduleName="Expense Management"
      title="Expense Categories"
      subtitle="Category-wise spend breakdown"
      exportName="expense-categories.csv"
      kpis={[{ label: 'Expense Heads', value: rows.length, icon: Tags }]}
      columns={[
        { key: 'category', label: 'Category' },
        { key: 'count', label: 'Vouchers', numeric: true },
        { key: 'total', label: 'Total Amount', numeric: true, render: (r) => formatINR(r.total) },
      ]}
      rows={rows}
    />
  );
}
