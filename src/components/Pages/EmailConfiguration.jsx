import { Mail } from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function EmailConfiguration() {
  const { companySettings } = useErp();
  const rows = [
    { id: 'E-1', host: 'smtp.skyebyte.in', port: 587, sender: companySettings.adminEmail, encryption: 'TLS', status: 'Active' },
  ];

  return (
    <SimplePage
      moduleName="Settings & Configuration"
      title="Email Configuration"
      subtitle="SMTP server settings for B2B invoices, salary slips, and reports"
      kpis={[{ label: 'Sender Email', value: companySettings.adminEmail, icon: Mail }]}
      columns={[
        { key: 'host', label: 'SMTP Host' },
        { key: 'port', label: 'Port', numeric: true },
        { key: 'sender', label: 'From Address' },
        { key: 'encryption', label: 'Security' },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
    />
  );
}
