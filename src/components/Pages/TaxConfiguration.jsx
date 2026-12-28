import { Percent } from 'lucide-react';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function TaxConfiguration() {
  const rows = [
    { id: 'TX-1', name: 'GST 0% (Exempt)', rate: '0%', type: 'Intra / Inter', status: 'Active' },
    { id: 'TX-2', name: 'GST 5%', rate: '5%', type: 'CGST 2.5% + SGST 2.5%', status: 'Active' },
    { id: 'TX-3', name: 'GST 12%', rate: '12%', type: 'CGST 6% + SGST 6%', status: 'Active' },
    { id: 'TX-4', name: 'GST 18%', rate: '18%', type: 'CGST 9% + SGST 9%', status: 'Active' },
    { id: 'TX-5', name: 'GST 28%', rate: '28%', type: 'CGST 14% + SGST 14%', status: 'Active' },
  ];

  return (
    <SimplePage
      moduleName="Settings & Configuration"
      title="Tax Configuration"
      subtitle="Configured GST tax rules and automatic CGST/SGST/IGST splitting"
      kpis={[{ label: 'Tax Rules', value: rows.length, icon: Percent }]}
      columns={[
        { key: 'name', label: 'Tax Rule' },
        { key: 'rate', label: 'Rate' },
        { key: 'type', label: 'Split Logic' },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
    />
  );
}
