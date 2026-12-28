import { useState } from 'react';
import { Calendar } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';

export default function PeriodicReports() {
  const { salesBills, purchases, expenses, filterByBranch } = useErp();
  const [period, setPeriod] = useState('Monthly');

  const sales = filterByBranch(salesBills).reduce((s, b) => s + b.totalAmount, 0);
  const purch = filterByBranch(purchases).reduce((s, p) => s + p.totalAmount, 0);
  const exp = filterByBranch(expenses).reduce((s, e) => s + e.amount, 0);
  const divisor = period === 'Daily' ? 30 : period === 'Weekly' ? 4 : 1;

  const rows = [
    { id: '1', metric: `${period} Sales Billing`, amount: Math.round(sales / divisor) },
    { id: '2', metric: `${period} Procurement Spend`, amount: Math.round(purch / divisor) },
    { id: '3', metric: `${period} Operating Expenses`, amount: Math.round(exp / divisor) },
  ];

  return (
    <SimplePage
      moduleName="Reports & Analytics"
      title="Daily / Weekly / Monthly Reports"
      subtitle="Switch reporting cadence to view normalized periodic run-rates"
      exportName={`periodic-${period.toLowerCase()}-report.csv`}
      headerActions={
        <select className="pos-select" style={{ width: 'auto' }} value={period} onChange={(e) => setPeriod(e.target.value)}>
          <option value="Daily">Daily</option>
          <option value="Weekly">Weekly</option>
          <option value="Monthly">Monthly</option>
        </select>
      }
      kpis={[{ label: 'Active Cadence', value: period, icon: Calendar }]}
      columns={[
        { key: 'metric', label: 'Performance Metric' },
        { key: 'amount', label: 'Normalized Value', numeric: true, render: (r) => formatINR(r.amount) },
      ]}
      rows={rows}
    />
  );
}
