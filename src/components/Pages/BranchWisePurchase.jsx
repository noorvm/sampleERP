import { ShoppingCart } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';

export default function BranchWisePurchase() {
  const { branches, purchases } = useErp();
  const rows = branches.map((b) => {
    const list = purchases.filter((p) => p.branchId === b.id);
    return {
      id: b.id,
      branchCode: b.branchCode,
      name: b.name,
      bills: list.length,
      taxable: list.reduce((s, x) => s + x.taxableAmount, 0),
      tax: list.reduce((s, x) => s + x.taxAmount, 0),
      total: list.reduce((s, x) => s + x.totalAmount, 0),
    };
  });

  return (
    <SimplePage
      moduleName="Branch Management"
      title="Branch-wise Purchase"
      subtitle="Supplier procurement totals and input GST by branch"
      exportName="branch-wise-purchase.csv"
      kpis={[
        { label: 'Total Purchases', value: formatINR(rows.reduce((s, r) => s + r.total, 0)), icon: ShoppingCart },
      ]}
      columns={[
        { key: 'branchCode', label: 'Code' },
        { key: 'name', label: 'Branch' },
        { key: 'bills', label: 'Bills', numeric: true },
        { key: 'taxable', label: 'Taxable', numeric: true, render: (r) => formatINR(r.taxable) },
        { key: 'tax', label: 'Input GST', numeric: true, render: (r) => formatINR(r.tax) },
        { key: 'total', label: 'Total Purchase', numeric: true, render: (r) => formatINR(r.total) },
      ]}
      rows={rows}
    />
  );
}
