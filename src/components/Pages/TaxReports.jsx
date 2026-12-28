import { FileBarChart2 } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function TaxReports() {
  const { salesBills, purchases, filterByBranch, selectedMonth } = useErp();
  const outTax = filterByBranch(salesBills).reduce((s, b) => s + b.gstAmount, 0);
  const inTax = filterByBranch(purchases).reduce((s, p) => s + p.taxAmount, 0);

  const rows = [
    { id: 'T-1', returnName: 'GSTR-1 Outward Supplies', period: selectedMonth, amount: outTax, status: 'Filed' },
    { id: 'T-2', returnName: 'GSTR-2B Input Tax Credit', period: selectedMonth, amount: inTax, status: 'Matched' },
    { id: 'T-3', returnName: 'GSTR-3B Monthly Tax Challan', period: selectedMonth, amount: Math.max(0, outTax - inTax), status: 'Pending' },
  ];

  return (
    <SimplePage
      moduleName="GST & Tax Management"
      title="Tax Reports"
      subtitle="Consolidated statutory tax compliance and filing summary"
      exportName="tax-reports.csv"
      kpis={[{ label: 'Compliance Returns', value: rows.length, icon: FileBarChart2 }]}
      columns={[
        { key: 'returnName', label: 'Return / Report' },
        { key: 'period', label: 'Tax Period' },
        { key: 'amount', label: 'Tax Value', numeric: true, render: (r) => formatINR(r.amount) },
        { key: 'status', label: 'Filing Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
    />
  );
}
