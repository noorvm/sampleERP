import { Plug } from 'lucide-react';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function ApiIntegrations() {
  const rows = [
    { id: 'API-1', service: 'NIC GST E-Invoice / E-Way Bill Portal', category: 'Statutory GST', mode: 'Production', status: 'Active' },
    { id: 'API-2', service: 'India Post Pincode Directory', category: 'Address Lookup', mode: 'REST API', status: 'Active' },
    { id: 'API-3', service: 'Razorpay / PineLabs POS Gateway', category: 'Payments', mode: 'Webhook', status: 'Active' },
    { id: 'API-4', service: 'WhatsApp Business Cloud API', category: 'Notifications', mode: 'Template API', status: 'Active' },
  ];

  return (
    <SimplePage
      moduleName="Settings & Configuration"
      title="API & Integrations"
      subtitle="Connected external tax, payment, pincode, and messaging gateways"
      kpis={[{ label: 'Active Integrations', value: rows.length, icon: Plug }]}
      columns={[
        { key: 'service', label: 'Integration Service' },
        { key: 'category', label: 'Category' },
        { key: 'mode', label: 'Connection' },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
    />
  );
}
