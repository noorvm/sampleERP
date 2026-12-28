import { FileMinus } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function DebitNote() {
  const { purchases, filterByBranch, getBranchName } = useErp();
  const rows = filterByBranch(purchases)
    .slice(0, 3)
    .map((p, idx) => ({
      id: `DN-2026-10${idx + 1}`,
      date: p.date,
      vendorName: p.vendorName,
      invoiceNo: p.invoiceNo,
      branchId: p.branchId,
      taxable: p.rate,
      gstAmount: Math.round((p.rate * p.gstPct) / 100),
      total: p.rate + Math.round((p.rate * p.gstPct) / 100),
      status: idx === 0 ? 'Approved' : 'Pending',
    }));

  return (
    <SimplePage
      moduleName="Purchase Management"
      title="Debit Note"
      subtitle="Supplier debit notes issued for purchase returns and rate differences"
      exportName="debit-notes.csv"
      kpis={[
        { label: 'Debit Notes Issued', value: rows.length, icon: FileMinus },
        { label: 'Total Debit Value', value: formatINR(rows.reduce((s, r) => s + r.total, 0)) },
      ]}
      columns={[
        { key: 'id', label: 'Debit Note #' },
        { key: 'date', label: 'Date' },
        { key: 'vendorName', label: 'Supplier' },
        { key: 'invoiceNo', label: 'Original Bill' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'taxable', label: 'Taxable', numeric: true, render: (r) => formatINR(r.taxable) },
        { key: 'gstAmount', label: 'GST', numeric: true, render: (r) => formatINR(r.gstAmount) },
        { key: 'total', label: 'Debit Total', numeric: true, render: (r) => formatINR(r.total) },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
    />
  );
}
