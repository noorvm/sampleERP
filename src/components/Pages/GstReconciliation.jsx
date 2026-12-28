import { GitCompare } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function GstReconciliation() {
  const { purchases, filterByBranch } = useErp();
  const rows = filterByBranch(purchases).map((p, idx) => ({
    id: p.id,
    invoiceNo: p.invoiceNo,
    vendorName: p.vendorName,
    bookGst: p.taxAmount,
    portalGst: idx === 2 ? p.taxAmount - 400 : p.taxAmount,
    diff: idx === 2 ? 400 : 0,
    status: idx === 2 ? 'Mismatch' : 'Matched',
  }));

  return (
    <SimplePage
      moduleName="GST & Tax Management"
      title="GST Reconciliation"
      subtitle="Reconcile ERP purchase register against GSTR-2A / 2B supplier filings"
      exportName="gst-reconciliation.csv"
      kpis={[
        { label: 'Matched Bills', value: rows.filter((r) => r.status === 'Matched').length, icon: GitCompare },
        { label: 'Mismatches', value: rows.filter((r) => r.status === 'Mismatch').length },
      ]}
      columns={[
        { key: 'invoiceNo', label: 'Invoice #' },
        { key: 'vendorName', label: 'Supplier' },
        { key: 'bookGst', label: 'Books ITC', numeric: true, render: (r) => formatINR(r.bookGst) },
        { key: 'portalGst', label: 'GSTR-2B ITC', numeric: true, render: (r) => formatINR(r.portalGst) },
        { key: 'diff', label: 'Difference', numeric: true, render: (r) => formatINR(r.diff) },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
    />
  );
}
