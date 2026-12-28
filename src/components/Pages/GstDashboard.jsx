import { Receipt } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import { sortByPaymentStatus } from '../../utils/statusSort';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function GstDashboard() {
  const { salesBills, purchases, filterByBranch, getBranchName } = useErp();
  const sales = sortByPaymentStatus(filterByBranch(salesBills));
  const purch = filterByBranch(purchases);

  const outputGst = sales.reduce((s, b) => s + b.gstAmount, 0);
  const inputItc = purch.reduce((s, p) => s + p.taxAmount, 0);
  const netLiability = Math.max(0, outputGst - inputItc);

  return (
    <SimplePage
      moduleName="GST & Tax Management"
      title="GST Dashboard"
      subtitle="Output tax liability, eligible input tax credit (ITC), and net GST payable"
      exportName="gst-dashboard.csv"
      kpis={[
        { label: 'Output GST Collected', value: formatINR(outputGst), icon: Receipt },
        { label: 'Input Tax Credit (ITC)', value: formatINR(inputItc) },
        { label: 'Net Tax Payable', value: formatINR(netLiability) },
        { label: 'GST Invoices', value: sales.length },
      ]}
      columns={[
        { key: 'id', label: 'Invoice #' },
        { key: 'date', label: 'Date' },
        { key: 'customerName', label: 'Customer' },
        { key: 'customerGstin', label: 'GSTIN' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'subtotal', label: 'Taxable', numeric: true, render: (r) => formatINR(r.subtotal) },
        { key: 'gstAmount', label: 'Total GST', numeric: true, render: (r) => formatINR(r.gstAmount) },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={sales}
    />
  );
}
