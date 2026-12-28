import { Layers } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';

export default function CostCentre() {
  const { branches, expenses, salesBills } = useErp();
  const rows = branches.map((b) => {
    const rev = salesBills.filter((s) => s.branchId === b.id).reduce((sum, s) => sum + s.totalAmount, 0);
    const cost = expenses.filter((e) => e.branchId === b.id).reduce((sum, e) => sum + e.amount, 0);
    return {
      id: b.id,
      code: b.branchCode,
      centre: b.name,
      revenue: rev,
      cost,
      net: rev - cost,
    };
  });

  return (
    <SimplePage
      moduleName="Accounts & Finance"
      title="Cost Centre"
      subtitle="Branch-level revenue vs direct cost centre performance"
      exportName="cost-centres.csv"
      kpis={[{ label: 'Active Cost Centres', value: rows.length, icon: Layers }]}
      columns={[
        { key: 'code', label: 'Code' },
        { key: 'centre', label: 'Cost Centre' },
        { key: 'revenue', label: 'Revenue', numeric: true, render: (r) => formatINR(r.revenue) },
        { key: 'cost', label: 'Allocated Cost', numeric: true, render: (r) => formatINR(r.cost) },
        { key: 'net', label: 'Contribution', numeric: true, render: (r) => formatINR(r.net) },
      ]}
      rows={rows}
    />
  );
}
