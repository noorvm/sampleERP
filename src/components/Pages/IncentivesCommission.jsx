import { Award } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function IncentivesCommission() {
  const { employees, filterByBranch, getBranchName } = useErp();
  const rows = filterByBranch(employees).map((e, i) => ({
    id: `INC-${200 + i}`,
    name: e.name,
    role: e.role,
    branchId: e.branchId,
    targetAchieved: `${92 + i * 2}%`,
    incentive: e.role === 'Staff' ? 2500 : 1500,
    status: i % 2 === 0 ? 'Approved' : 'Pending',
  }));

  return (
    <SimplePage
      moduleName="Employee Management"
      title="Incentives & Commission"
      subtitle="Sales target incentives and counter performance bonuses"
      exportName="incentives-commission.csv"
      kpis={[{ label: 'Total Incentives', value: formatINR(rows.reduce((s, r) => s + r.incentive, 0)), icon: Award }]}
      columns={[
        { key: 'id', label: 'Ref #' },
        { key: 'name', label: 'Employee' },
        { key: 'role', label: 'Role' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'targetAchieved', label: 'Target %' },
        { key: 'incentive', label: 'Bonus', numeric: true, render: (r) => formatINR(r.incentive) },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
    />
  );
}
