import { Radio } from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function ActiveSessions() {
  const { loginLogs, filterByBranch, getBranchName } = useErp();
  const rows = filterByBranch(loginLogs).filter((l) => l.status === 'Active');

  return (
    <SimplePage
      moduleName="User & Permission Management"
      title="Active Sessions"
      subtitle="Currently signed-in ERP terminals and active web sessions"
      exportName="active-sessions.csv"
      kpis={[{ label: 'Active Sessions', value: rows.length, icon: Radio, color: '#15803d' }]}
      columns={[
        { key: 'userId', label: 'User ID' },
        { key: 'userName', label: 'User' },
        { key: 'role', label: 'Role' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'loginTime', label: 'Started At' },
        { key: 'ip', label: 'IP Address' },
        { key: 'status', label: 'State', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
    />
  );
}
