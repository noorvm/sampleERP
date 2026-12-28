import { Users } from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function BranchUsers() {
  const { employees, filterByBranch, getBranchName } = useErp();
  const rows = filterByBranch(employees);

  return (
    <SimplePage
      moduleName="Branch Management"
      title="Branch Users"
      subtitle="Staff, accountants, HR, and managers assigned to each branch"
      exportName="branch-users.csv"
      kpis={[{ label: 'Assigned Users', value: rows.length, icon: Users }]}
      columns={[
        { key: 'id', label: 'User ID' },
        { key: 'name', label: 'Full Name' },
        { key: 'role', label: 'Role' },
        { key: 'designation', label: 'Designation' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'email', label: 'Email' },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
    />
  );
}
