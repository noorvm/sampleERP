import { TrendingUp } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';

export default function ProfitReports() {
  const { salesBills, expenses } = useErp();

  const totalRevenue = salesBills.reduce((sum, s) => sum + (Number(s.subtotal) || 0), 0);
  const totalGrossMargin = salesBills.reduce((sum, s) => sum + (Number(s.marginGained) || 0), 0);
  const totalCogs = Math.max(0, totalRevenue - totalGrossMargin);
  const totalExpenses = expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
  const netSurplus = totalGrossMargin - totalExpenses;
  const marginPct = totalRevenue > 0 ? ((totalGrossMargin / totalRevenue) * 100).toFixed(2) : '0.00';

  const rows = [
    {
      id: 'rev',
      particular: 'Taxable Sales Revenue',
      category: 'Income',
      amount: totalRevenue,
      notes: `${salesBills.length} sales invoices`,
    },
    {
      id: 'cogs',
      particular: 'Estimated Cost of Goods Sold',
      category: 'Direct Cost',
      amount: totalCogs,
      notes: 'Taxable sales less gross margin',
    },
    {
      id: 'gross',
      particular: 'Gross Profit / Margin',
      category: 'Profit',
      amount: totalGrossMargin,
      notes: `${marginPct}% gross margin`,
    },
    {
      id: 'exp',
      particular: 'Operating & Payroll Expenses',
      category: 'Expense',
      amount: totalExpenses,
      notes: `${expenses.length} expense vouchers`,
    },
    {
      id: 'net',
      particular: 'Net Surplus / Profit',
      category: 'Net Result',
      amount: netSurplus,
      notes: 'Gross margin minus operating expenses',
    },
  ];

  return (
    <SimplePage
      moduleName="Reports & Analytics"
      title="Profit Reports"
      subtitle="Store-wide gross margin vs operating expenses and net profitability"
      exportName="profit-report.csv"
      kpis={[
        { label: 'Gross Profit', value: formatINR(totalGrossMargin), icon: TrendingUp },
        { label: 'Operating Expenses', value: formatINR(totalExpenses) },
        { label: 'Net Surplus', value: formatINR(netSurplus) },
      ]}
      columns={[
        { key: 'particular', label: 'Particular' },
        { key: 'category', label: 'Category' },
        { key: 'amount', label: 'Amount', numeric: true, render: (r) => formatINR(r.amount) },
        { key: 'notes', label: 'Notes' },
      ]}
      rows={rows}
    />
  );
}
