import { useState } from 'react';
import { LockKeyhole } from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';

export default function PasswordReset() {
  const { userSettings, filterByBranch, getBranchName } = useErp();
  const [notice, setNotice] = useState('');
  const rows = filterByBranch(userSettings);

  return (
    <SimplePage
      moduleName="User & Permission Management"
      title="Password Reset"
      subtitle="Send secure password reset links to branch users"
      kpis={[{ label: 'Managed Users', value: rows.length, icon: LockKeyhole }]}
      topSection={notice ? <div className="alert-banner">{notice}</div> : null}
      columns={[
        { key: 'id', label: 'User ID' },
        { key: 'name', label: 'Name' },
        { key: 'email', label: 'Email' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        {
          key: 'reset',
          label: 'Action',
          render: (r) => (
            <button
              type="button"
              className="pos-btn pos-btn-outline pos-btn-sm"
              onClick={() => setNotice(`Password reset link sent to ${r.email || r.name}.`)}
            >
              Send Reset Link
            </button>
          ),
        },
      ]}
      rows={rows}
    />
  );
}
