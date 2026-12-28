import { BarChart2 } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';

export default function BranchComparison() {
  const { branches, salesBills, purchases, products, employees } = useErp();
  const rows = branches.map((b) => ({
    id: b.id,
    name: b.name,
    sales: salesBills.filter((s) => s.branchId === b.id).reduce((sum, s) => sum + s.totalAmount, 0),
    purchases: purchases.filter((p) => p.branchId === b.id).reduce((sum, p) => sum + p.totalAmount, 0),
    stock: products.filter((p) => p.branchId === b.id).reduce((sum, p) => sum + p.purchasedPrice * p.qty, 0),
    staff: employees.filter((e) => e.branchId === b.id).length,
  }));

  return (
    <SimplePage
      moduleName="Branch Management"
      title="Branch Comparison"
      subtitle="Side-by-side scorecard of sales, procurement, stock, and staffing"
      exportName="branch-comparison.csv"
      kpis={[{ label: 'Compared Branches', value: rows.length, icon: BarChart2 }]}
      columns={[
        { key: 'name', label: 'Branch' },
        { key: 'sales', label: 'Sales', numeric: true, render: (r) => formatINR(r.sales) },
        { key: 'purchases', label: 'Purchases', numeric: true, render: (r) => formatINR(r.purchases) },
        { key: 'stock', label: 'Inventory', numeric: true, render: (r) => formatINR(r.stock) },
        { key: 'staff', label: 'Staff Count', numeric: true },
      ]}
      rows={rows}
    />
  );
}
