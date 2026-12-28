import { ShieldAlert } from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function TwoFactorAuth() {
  const { userSettings, updateUserAccount, filterByBranch, getBranchName } = useErp();
  const rows = filterByBranch(userSettings);

  return (
    <SimplePage
      moduleName="User & Permission Management"
      title="Two-Factor Authentication"
      subtitle="Enforce TOTP / OTP 2FA security per user account"
      kpis={[
        { label: '2FA Enabled', value: rows.filter((r) => r.twoFactor).length, icon: ShieldAlert },
      ]}
      columns={[
        { key: 'id', label: 'User ID' },
        { key: 'name', label: 'Name' },
        { key: 'role', label: 'Role' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'twoFactor', label: '2FA Status', render: (r) => <StatusBadge status={r.twoFactor ? 'Active' : 'Pending'} /> },
        {
          key: 'toggle',
          label: 'Toggle 2FA',
          render: (r) => (
            <button
              type="button"
              className="pos-btn pos-btn-outline pos-btn-sm"
              onClick={() => updateUserAccount(r.id, { twoFactor: !r.twoFactor })}
            >
              {r.twoFactor ? 'Disable' : 'Enable'}
            </button>
          ),
        },
      ]}
      rows={rows}
    />
  );
}
