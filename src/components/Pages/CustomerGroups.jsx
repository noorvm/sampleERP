import { Layers } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';

export default function CustomerGroups() {
  const { customers, filterByBranch } = useErp();
  const rows = Object.values(
    filterByBranch(customers).reduce((acc, c) => {
      if (!acc[c.customerType]) {
        acc[c.customerType] = { id: c.customerType, group: c.customerType, count: 0, creditPool: 0, outstanding: 0 };
      }
      acc[c.customerType].count += 1;
      acc[c.customerType].creditPool += c.creditLimit;
      acc[c.customerType].outstanding += c.outstanding;
      return acc;
    }, {})
  );

  return (
    <SimplePage
      moduleName="Customer Management"
      title="Customer Groups"
      subtitle="Segment summary across B2B, B2C, B2G, D2C, and C2B accounts"
      exportName="customer-groups.csv"
      kpis={[{ label: 'Active Segments', value: rows.length, icon: Layers }]}
      columns={[
        { key: 'group', label: 'Customer Segment' },
        { key: 'count', label: 'Accounts', numeric: true },
        { key: 'creditPool', label: 'Combined Credit Limit', numeric: true, render: (r) => formatINR(r.creditPool) },
        { key: 'outstanding', label: 'Total Outstanding', numeric: true, render: (r) => formatINR(r.outstanding) },
      ]}
      rows={rows}
    />
  );
}
