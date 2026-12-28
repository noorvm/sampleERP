import { useState } from 'react';
import { Database } from 'lucide-react';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function BackupRestore() {
  const [backups, setBackups] = useState([
    { id: 'BKP-20261215', date: '2026-12-15 08:00 AM', size: '4.2 MB', scope: 'Store Data + Ledgers', status: 'Completed' },
    { id: 'BKP-20261214', date: '2026-12-14 08:00 AM', size: '4.1 MB', scope: 'Store Data + Ledgers', status: 'Completed' },
  ]);

  const handleBackup = () => {
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    setBackups((prev) => [
      { id: `BKP-${Date.now().toString().slice(-6)}`, date: now, size: '4.3 MB', scope: 'Full ERP Snapshot', status: 'Completed' },
      ...prev,
    ]);
  };

  return (
    <SimplePage
      moduleName="Settings & Configuration"
      title="Backup & Restore"
      subtitle="Automated daily snapshots and manual on-demand database backups"
      kpis={[{ label: 'Saved Snapshots', value: backups.length, icon: Database }]}
      headerActions={
        <button type="button" className="pos-btn pos-btn-primary pos-btn-sm" onClick={handleBackup}>
          + Create Snapshot Now
        </button>
      }
      columns={[
        { key: 'id', label: 'Backup ID' },
        { key: 'date', label: 'Timestamp' },
        { key: 'scope', label: 'Scope' },
        { key: 'size', label: 'Size' },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={backups}
    />
  );
}
