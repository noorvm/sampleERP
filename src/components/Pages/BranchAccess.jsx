import { Building2 } from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';

export default function BranchAccess() {
  const { branches, userSettings, updateUserAccount, filterByBranch, getBranchName } = useErp();
  const rows = filterByBranch(userSettings);

  return (
    <SimplePage
      moduleName="User & Permission Management"
      title="Branch Access"
      subtitle="Control which branch scope each user can view and operate in"
      exportName="branch-access.csv"
      kpis={[{ label: 'User Scopes', value: rows.length, icon: Building2 }]}
      columns={[
        { key: 'id', label: 'User ID' },
        { key: 'name', label: 'Name' },
        { key: 'role', label: 'Role' },
        { key: 'branchId', label: 'Assigned Branch', render: (r) => getBranchName(r.branchId) },
        {
          key: 'reassign',
          label: 'Change Branch',
          render: (r) => (
            <select
              className="pos-select"
              style={{ width: 'auto', padding: '4px 8px' }}
              value={r.branchId}
              onChange={(e) => updateUserAccount(r.id, { branchId: e.target.value })}
            >
              {branches.map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          ),
        },
      ]}
      rows={rows}
    />
  );
}
