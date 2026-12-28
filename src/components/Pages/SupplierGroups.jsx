import { Layers } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';

export default function SupplierGroups() {
  const { suppliers, filterByBranch } = useErp();
  const rows = Object.values(
    filterByBranch(suppliers).reduce((acc, s) => {
      if (!acc[s.group]) {
        acc[s.group] = { id: s.group, group: s.group, count: 0, purchases: 0, paid: 0 };
      }
      acc[s.group].count += 1;
      acc[s.group].purchases += s.totalPurchases;
      acc[s.group].paid += s.paidAmount;
      return acc;
    }, {})
  );

  return (
    <SimplePage
      moduleName="Supplier Management"
      title="Supplier Groups"
      subtitle="Vendor classification by product category and purchase volume"
      exportName="supplier-groups.csv"
      kpis={[{ label: 'Vendor Categories', value: rows.length, icon: Layers }]}
      columns={[
        { key: 'group', label: 'Supplier Group' },
        { key: 'count', label: 'Vendors', numeric: true },
        { key: 'purchases', label: 'Total Purchases', numeric: true, render: (r) => formatINR(r.purchases) },
        { key: 'paid', label: 'Total Paid', numeric: true, render: (r) => formatINR(r.paid) },
      ]}
      rows={rows}
    />
  );
}
