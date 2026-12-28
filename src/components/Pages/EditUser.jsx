import { UserCog } from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function EditUser() {
  const { userSettings, updateUserAccount, filterByBranch, getBranchName } = useErp();
  const rows = filterByBranch(userSettings);

  return (
    <SimplePage
      moduleName="User & Permission Management"
      title="Edit User"
      subtitle="Toggle active account status or adjust user branch assignments"
      exportName="edit-users.csv"
      kpis={[{ label: 'Editable Accounts', value: rows.length, icon: UserCog }]}
      columns={[
        { key: 'id', label: 'User ID' },
        { key: 'name', label: 'Name' },
        { key: 'email', label: 'Email' },
        { key: 'role', label: 'Role' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        {
          key: 'action',
          label: 'Toggle Status',
          render: (r) => (
            <button
              type="button"
              className="pos-btn pos-btn-outline pos-btn-sm"
              onClick={() => updateUserAccount(r.id, { status: r.status === 'Active' ? 'Inactive' : 'Active' })}
            >
              {r.status === 'Active' ? 'Deactivate' : 'Activate'}
            </button>
          ),
        },
      ]}
      rows={rows}
    />
  );
}
