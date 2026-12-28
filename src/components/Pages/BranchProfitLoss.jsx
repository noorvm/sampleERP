import { TrendingUp } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';

export default function BranchProfitLoss() {
  const { branches, salesBills, expenses } = useErp();
  const rows = branches.map((b) => {
    const revenue = salesBills.filter((s) => s.branchId === b.id).reduce((sum, s) => sum + s.subtotal, 0);
    const grossMargin = salesBills.filter((s) => s.branchId === b.id).reduce((sum, s) => sum + s.marginGained, 0);
    const exp = expenses.filter((e) => e.branchId === b.id).reduce((sum, e) => sum + e.amount, 0);
    return {
      id: b.id,
      name: b.name,
      revenue,
      grossMargin,
      exp,
      net: grossMargin - exp,
    };
  });

  return (
    <SimplePage
      moduleName="Branch Management"
      title="Branch Profit & Loss"
      subtitle="Net operating profit/loss comparison per branch"
      exportName="branch-profit-loss.csv"
      kpis={[
        { label: 'Gross Margin', value: formatINR(rows.reduce((s, r) => s + r.grossMargin, 0)), icon: TrendingUp },
      ]}
      columns={[
        { key: 'name', label: 'Branch' },
        { key: 'revenue', label: 'Taxable Revenue', numeric: true, render: (r) => formatINR(r.revenue) },
        { key: 'grossMargin', label: 'Gross Margin', numeric: true, render: (r) => formatINR(r.grossMargin) },
        { key: 'exp', label: 'Expenses', numeric: true, render: (r) => formatINR(r.exp) },
        { key: 'net', label: 'Net Profit / (Loss)', numeric: true, render: (r) => formatINR(r.net) },
      ]}
      rows={rows}
    />
  );
}
