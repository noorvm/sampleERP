import { ShieldCheck } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function InputTaxCredit() {
  const { purchases, filterByBranch, getBranchName } = useErp();
  const rows = filterByBranch(purchases).map((p) => ({
    ...p,
    eligibility: p.vendorGstin ? 'Matched' : 'Pending',
  }));

  return (
    <SimplePage
      moduleName="GST & Tax Management"
      title="Input Tax Credit (ITC)"
      subtitle="Claimable GST credit from registered supplier purchase invoices"
      exportName="input-tax-credit.csv"
      kpis={[
        { label: 'Eligible ITC', value: formatINR(rows.reduce((s, r) => s + r.taxAmount, 0)), icon: ShieldCheck },
        { label: 'Verified Invoices', value: rows.filter((r) => r.eligibility === 'Matched').length },
      ]}
      columns={[
        { key: 'invoiceNo', label: 'Supplier Bill #' },
        { key: 'vendorName', label: 'Supplier' },
        { key: 'vendorGstin', label: 'Supplier GSTIN' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'taxableAmount', label: 'Taxable', numeric: true, render: (r) => formatINR(r.taxableAmount) },
        { key: 'taxAmount', label: 'Claimable ITC', numeric: true, render: (r) => formatINR(r.taxAmount) },
        { key: 'eligibility', label: 'GSTR-2B Status', render: (r) => <StatusBadge status={r.eligibility} /> },
      ]}
      rows={rows}
    />
  );
}
