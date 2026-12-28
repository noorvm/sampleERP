import { IndianRupee } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';

export default function BranchWiseSales() {
  const { branches, salesBills } = useErp();
  const rows = branches.map((b) => {
    const bills = salesBills.filter((s) => s.branchId === b.id);
    return {
      id: b.id,
      branchCode: b.branchCode,
      name: b.name,
      invoices: bills.length,
      taxable: bills.reduce((s, x) => s + x.subtotal, 0),
      gst: bills.reduce((s, x) => s + x.gstAmount, 0),
      total: bills.reduce((s, x) => s + x.totalAmount, 0),
    };
  });

  return (
    <SimplePage
      moduleName="Branch Management"
      title="Branch-wise Sales"
      subtitle="Revenue, taxable value, and GST collected across branches"
      exportName="branch-wise-sales.csv"
      kpis={[
        { label: 'Combined Sales', value: formatINR(rows.reduce((s, r) => s + r.total, 0)), icon: IndianRupee },
      ]}
      columns={[
        { key: 'branchCode', label: 'Code' },
        { key: 'name', label: 'Branch' },
        { key: 'invoices', label: 'Invoices', numeric: true },
        { key: 'taxable', label: 'Taxable', numeric: true, render: (r) => formatINR(r.taxable) },
        { key: 'gst', label: 'GST', numeric: true, render: (r) => formatINR(r.gst) },
        { key: 'total', label: 'Total Sales', numeric: true, render: (r) => formatINR(r.total) },
      ]}
      rows={rows}
    />
  );
}
