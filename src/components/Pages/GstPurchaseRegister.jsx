import { FileText } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';

export default function GstPurchaseRegister() {
  const { purchases, filterByBranch, getBranchName } = useErp();
  const rows = filterByBranch(purchases).map((p) => ({
    ...p,
    cgst: p.taxAmount / 2,
    sgst: p.taxAmount / 2,
  }));

  return (
    <SimplePage
      moduleName="GST & Tax Management"
      title="GST Purchase Register"
      subtitle="Inward taxable purchases eligible for input tax credit"
      exportName="gst-purchase-register.csv"
      kpis={[
        { label: 'Taxable Purchases', value: formatINR(rows.reduce((s, r) => s + r.taxableAmount, 0)), icon: FileText },
        { label: 'Total Input GST', value: formatINR(rows.reduce((s, r) => s + r.taxAmount, 0)) },
      ]}
      columns={[
        { key: 'date', label: 'Date' },
        { key: 'invoiceNo', label: 'Supplier Bill #' },
        { key: 'vendorName', label: 'Supplier' },
        { key: 'vendorGstin', label: 'GSTIN' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'taxableAmount', label: 'Taxable', numeric: true, render: (r) => formatINR(r.taxableAmount) },
        { key: 'cgst', label: 'CGST', numeric: true, render: (r) => formatINR(r.cgst) },
        { key: 'sgst', label: 'SGST', numeric: true, render: (r) => formatINR(r.sgst) },
        { key: 'totalAmount', label: 'Gross', numeric: true, render: (r) => formatINR(r.totalAmount) },
      ]}
      rows={rows}
    />
  );
}
