import { Receipt } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import { sortByPaymentStatus } from '../../utils/statusSort';
import SimplePage from '../common/SimplePage';

export default function GstReports() {
  const { salesBills, filterByBranch, getBranchName } = useErp();
  const rows = sortByPaymentStatus(filterByBranch(salesBills));

  return (
    <SimplePage
      moduleName="Reports & Analytics"
      title="GST Reports"
      subtitle="Invoice-wise CGST, SGST, and IGST analytics for audit export"
      exportName="gst-report.csv"
      kpis={[
        { label: 'Total GST Collected', value: formatINR(rows.reduce((s, r) => s + r.gstAmount, 0)), icon: Receipt },
      ]}
      columns={[
        { key: 'id', label: 'Invoice #' },
        { key: 'date', label: 'Date' },
        { key: 'customerName', label: 'Customer' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'cgstAmount', label: 'CGST', numeric: true, render: (r) => formatINR(r.cgstAmount) },
        { key: 'sgstAmount', label: 'SGST', numeric: true, render: (r) => formatINR(r.sgstAmount) },
        { key: 'igstAmount', label: 'IGST', numeric: true, render: (r) => formatINR(r.igstAmount) },
        { key: 'gstAmount', label: 'Total GST', numeric: true, render: (r) => formatINR(r.gstAmount) },
      ]}
      rows={rows}
    />
  );
}
