import { History } from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function LoginHistory() {
  const { loginLogs, filterByBranch, getBranchName } = useErp();
  const rows = filterByBranch(loginLogs);

  return (
    <SimplePage
      moduleName="User & Permission Management"
      title="Login History"
      subtitle="Audit trail of user sign-ins, logout times, and terminal IPs"
      exportName="login-history.csv"
      kpis={[{ label: 'Login Events', value: rows.length, icon: History }]}
      columns={[
        { key: 'userId', label: 'User ID' },
        { key: 'userName', label: 'User' },
        { key: 'role', label: 'Role' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'loginTime', label: 'Login Time' },
        { key: 'logoutTime', label: 'Logout Time' },
        { key: 'ip', label: 'IP Address' },
        { key: 'status', label: 'Session', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
    />
  );
}
