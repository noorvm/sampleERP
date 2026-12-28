import { RefreshCw } from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function OfflineSyncSettings() {
  const { branches, companySettings, updateCompanySettings } = useErp();
  const rows = branches.map((b) => ({
    id: b.id,
    branch: b.name,
    terminal: `${b.branchCode}-POS-01`,
    lastSync: '2026-12-15 09:40 AM',
    status: companySettings.offlineSync ? 'Active' : 'Pending',
  }));

  return (
    <SimplePage
      moduleName="Settings & Configuration"
      title="Offline Sync Settings"
      subtitle="Manage offline POS billing queue and automatic cloud synchronization"
      kpis={[{ label: 'Offline Sync', value: companySettings.offlineSync ? 'Enabled' : 'Paused', icon: RefreshCw }]}
      headerActions={
        <button
          type="button"
          className="pos-btn pos-btn-outline pos-btn-sm"
          onClick={() => updateCompanySettings({ offlineSync: !companySettings.offlineSync })}
        >
          {companySettings.offlineSync ? 'Pause Sync' : 'Enable Sync'}
        </button>
      }
      columns={[
        { key: 'branch', label: 'Branch' },
        { key: 'terminal', label: 'Terminal ID' },
        { key: 'lastSync', label: 'Last Synced' },
        { key: 'status', label: 'Sync Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
    />
  );
}
