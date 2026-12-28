import { Truck } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';

export default function SupplierReports() {
  const { suppliers, filterByBranch, getBranchName } = useErp();
  const rows = filterByBranch(suppliers).map((s) => ({
    ...s,
    due: Math.max(0, s.openingBalance + s.totalPurchases - s.paidAmount),
  }));

  return (
    <SimplePage
      moduleName="Reports & Analytics"
      title="Supplier Reports"
      subtitle="Supplier procurement volume, settlements, and payable balances"
      exportName="supplier-report.csv"
      kpis={[
        { label: 'Suppliers', value: rows.length, icon: Truck },
        { label: 'Total Purchases', value: formatINR(rows.reduce((s, r) => s + r.totalPurchases, 0)) },
      ]}
      columns={[
        { key: 'name', label: 'Supplier' },
        { key: 'group', label: 'Group' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'totalPurchases', label: 'Purchases', numeric: true, render: (r) => formatINR(r.totalPurchases) },
        { key: 'paidAmount', label: 'Paid', numeric: true, render: (r) => formatINR(r.paidAmount) },
        { key: 'due', label: 'Due', numeric: true, render: (r) => formatINR(r.due) },
      ]}
      rows={rows}
    />
  );
}
