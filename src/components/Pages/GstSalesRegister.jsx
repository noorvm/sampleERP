import { FileSpreadsheet } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import { sortByPaymentStatus } from '../../utils/statusSort';
import StatusBadge from '../common/StatusBadge';
import SimplePage from '../common/SimplePage';

export default function GstSalesRegister() {
  const { salesBills, filterByBranch, getBranchName } = useErp();
  const rows = sortByPaymentStatus(filterByBranch(salesBills));

  return (
    <SimplePage
      moduleName="GST & Tax Management"
      title="GST Sales Register"
      subtitle="Outward supply invoices with CGST, SGST, and IGST breakup"
      exportName="gst-sales-register.csv"
      kpis={[
        { label: 'Taxable Sales', value: formatINR(rows.reduce((s, r) => s + r.subtotal, 0)), icon: FileSpreadsheet },
        { label: 'CGST + SGST', value: formatINR(rows.reduce((s, r) => s + r.cgstAmount + r.sgstAmount, 0)) },
        { label: 'IGST', value: formatINR(rows.reduce((s, r) => s + r.igstAmount, 0)) },
      ]}
      columns={[
        { key: 'date', label: 'Date' },
        { key: 'id', label: 'Invoice #' },
        { key: 'customerName', label: 'Customer' },
        { key: 'customerGstin', label: 'GSTIN' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'subtotal', label: 'Taxable', numeric: true, render: (r) => formatINR(r.subtotal) },
        { key: 'cgstAmount', label: 'CGST', numeric: true, render: (r) => formatINR(r.cgstAmount) },
        { key: 'sgstAmount', label: 'SGST', numeric: true, render: (r) => formatINR(r.sgstAmount) },
        { key: 'igstAmount', label: 'IGST', numeric: true, render: (r) => formatINR(r.igstAmount) },
        { key: 'totalAmount', label: 'Total', numeric: true, render: (r) => formatINR(r.totalAmount) },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
    />
  );
}
