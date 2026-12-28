import { Clock } from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function ShiftManagement() {
  const { employees, filterByBranch, getBranchName } = useErp();
  const rows = filterByBranch(employees);

  return (
    <SimplePage
      moduleName="Employee Management"
      title="Shift Management"
      subtitle="Staff counter shift rosters and duty timings"
      exportName="shift-roster.csv"
      kpis={[{ label: 'Rostered Staff', value: rows.length, icon: Clock }]}
      columns={[
        { key: 'id', label: 'Emp ID' },
        { key: 'name', label: 'Employee' },
        { key: 'department', label: 'Department' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'shift', label: 'Assigned Shift' },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
    />
  );
}
