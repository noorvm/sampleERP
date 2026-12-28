import { TrendingUp } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';

export default function ProfitLoss() {
  const { salesBills, expenses, filterByBranch } = useErp();
  const sales = filterByBranch(salesBills);
  const exp = filterByBranch(expenses);

  const revenue = sales.reduce((s, b) => s + b.subtotal, 0);
  const grossMargin = sales.reduce((s, b) => s + b.marginGained, 0);
  const cogs = Math.max(0, revenue - grossMargin);
  const operatingExp = exp.reduce((s, e) => s + e.amount, 0);
  const netProfit = grossMargin - operatingExp;

  const rows = [
    { id: '1', head: 'Sales Revenue (Excl. GST)', group: 'Direct Income', amount: revenue },
    { id: '2', head: 'Cost of Goods Sold (COGS)', group: 'Direct Expense', amount: cogs },
    { id: '3', head: 'Gross Margin', group: 'Gross Profit', amount: grossMargin },
    { id: '4', head: 'Salaries, Rent, Transport & Maintenance', group: 'Indirect Expenses', amount: operatingExp },
    { id: '5', head: 'Net Operating Profit / (Loss)', group: 'Net Profit', amount: netProfit },
  ];

  return (
    <SimplePage
      moduleName="Accounts & Finance"
      title="Profit & Loss"
      subtitle="Income statement summarizing direct margins and indirect expenses"
      exportName="profit-and-loss.csv"
      kpis={[
        { label: 'Sales Revenue', value: formatINR(revenue), icon: TrendingUp },
        { label: 'Gross Profit', value: formatINR(grossMargin) },
        { label: 'Operating Expenses', value: formatINR(operatingExp) },
        { label: 'Net Profit', value: formatINR(netProfit) },
      ]}
      columns={[
        { key: 'head', label: 'Particulars' },
        { key: 'group', label: 'Account Group' },
        { key: 'amount', label: 'Amount (₹)', numeric: true, render: (r) => formatINR(r.amount) },
      ]}
      rows={rows}
    />
  );
}
