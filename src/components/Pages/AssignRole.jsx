import { Shield } from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';

export default function AssignRole() {
  const { userSettings, updateUserAccount, filterByBranch, getBranchName } = useErp();
  const rows = filterByBranch(userSettings);

  return (
    <SimplePage
      moduleName="User & Permission Management"
      title="Assign Role"
      subtitle="Update user access roles across HR, Accountant, and Staff"
      exportName="user-roles.csv"
      kpis={[{ label: 'Users', value: rows.length, icon: Shield }]}
      columns={[
        { key: 'id', label: 'User ID' },
        { key: 'name', label: 'Name' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'role', label: 'Current Role' },
        {
          key: 'changeRole',
          label: 'Assign Role',
          render: (r) => (
            <select
              className="pos-select"
              style={{ width: 'auto', padding: '4px 8px' }}
              value={r.role}
              onChange={(e) => updateUserAccount(r.id, { role: e.target.value })}
            >
              <option value="HR">HR</option>
              <option value="Accountant">Accountant</option>
              <option value="Staff">Staff</option>
            </select>
          ),
        },
      ]}
      rows={rows}
    />
  );
}
