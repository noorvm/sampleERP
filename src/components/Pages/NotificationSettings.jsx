import { Bell } from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function NotificationSettings() {
  const { companySettings, updateCompanySettings } = useErp();
  const rows = [
    { id: 'N-1', alert: 'Low Stock Threshold Breach', channel: 'Dashboard + Email', status: 'Active' },
    { id: 'N-2', alert: 'Pending Purchase & Expense Approvals', channel: 'Dashboard + Email', status: 'Active' },
    { id: 'N-3', alert: 'Daily Branch Closing Summary', channel: 'WhatsApp + Email', status: companySettings.emailAlerts ? 'Active' : 'Pending' },
  ];

  return (
    <SimplePage
      moduleName="Settings & Configuration"
      title="Notification Settings"
      subtitle="Control automated low-stock, approval, and daily closing alerts"
      kpis={[{ label: 'Email Alerts', value: companySettings.emailAlerts ? 'On' : 'Off', icon: Bell }]}
      headerActions={
        <button
          type="button"
          className="pos-btn pos-btn-outline pos-btn-sm"
          onClick={() => updateCompanySettings({ emailAlerts: !companySettings.emailAlerts })}
        >
          Toggle Email Alerts
        </button>
      }
      columns={[
        { key: 'alert', label: 'Notification Event' },
        { key: 'channel', label: 'Delivery Channel' },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
    />
  );
}
