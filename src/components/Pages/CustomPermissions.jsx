import { KeyRound } from 'lucide-react';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function CustomPermissions() {
  const rows = [
    { id: 'P-1', role: 'Accountant', create: 'Yes', edit: 'Yes', delete: 'No', approve: 'Purchase / Expense', exportData: 'Yes', status: 'Active' },
    { id: 'P-2', role: 'HR', create: 'Yes', edit: 'Yes', delete: 'No', approve: 'Leave / Attendance', exportData: 'Yes', status: 'Active' },
    { id: 'P-3', role: 'Staff', create: 'POS / Expense', edit: 'Own Entries', delete: 'No', approve: 'No', exportData: 'No', status: 'Active' },
  ];

  return (
    <SimplePage
      moduleName="User & Permission Management"
      title="Custom Permissions"
      subtitle="Granular role matrix controlling create, edit, approve, and export capabilities"
      exportName="custom-permissions.csv"
      kpis={[{ label: 'Permission Profiles', value: rows.length, icon: KeyRound }]}
      columns={[
        { key: 'role', label: 'Role' },
        { key: 'create', label: 'Create' },
        { key: 'edit', label: 'Edit' },
        { key: 'delete', label: 'Delete' },
        { key: 'approve', label: 'Approve' },
        { key: 'exportData', label: 'Export' },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
    />
  );
}
