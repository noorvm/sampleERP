import { Building2 } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';

export default function BranchPerformance() {
  const { branches, salesBills, purchases, products } = useErp();
  const rows = branches.map((b) => ({
    id: b.id,
    code: b.branchCode,
    name: b.name,
    sales: salesBills.filter((s) => s.branchId === b.id).reduce((sum, s) => sum + s.totalAmount, 0),
    margin: salesBills.filter((s) => s.branchId === b.id).reduce((sum, s) => sum + s.marginGained, 0),
    purchases: purchases.filter((p) => p.branchId === b.id).reduce((sum, p) => sum + p.totalAmount, 0),
    stock: products.filter((p) => p.branchId === b.id).reduce((sum, p) => sum + p.purchasedPrice * p.qty, 0),
  }));

  return (
    <SimplePage
      moduleName="Reports & Analytics"
      title="Branch Performance"
      subtitle="Side-by-side comparison of sales, margin, purchases, and inventory across branches"
      exportName="branch-performance.csv"
      kpis={[{ label: 'Active Branches', value: rows.length, icon: Building2 }]}
      columns={[
        { key: 'code', label: 'Code' },
        { key: 'name', label: 'Branch Name' },
        { key: 'sales', label: 'Sales', numeric: true, render: (r) => formatINR(r.sales) },
        { key: 'margin', label: 'Margin', numeric: true, render: (r) => formatINR(r.margin) },
        { key: 'purchases', label: 'Purchases', numeric: true, render: (r) => formatINR(r.purchases) },
        { key: 'stock', label: 'Closing Stock', numeric: true, render: (r) => formatINR(r.stock) },
      ]}
      rows={rows}
    />
  );
}
