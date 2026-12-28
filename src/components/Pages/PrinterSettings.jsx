import { Printer } from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function PrinterSettings() {
  const { companySettings } = useErp();
  const rows = [
    { id: 'PR-1', name: 'Epson TM-T82III Receipt', type: 'Thermal 80mm', interface: 'USB / LAN', branch: 'All Counters', status: 'Active' },
    { id: 'PR-2', name: 'HP LaserJet Pro A4', type: 'A4 Tax Invoice', interface: 'Network', branch: 'Back Office', status: 'Active' },
  ];

  return (
    <SimplePage
      moduleName="Settings & Configuration"
      title="Printer Settings"
      subtitle="Default receipt and tax invoice printer profiles"
      kpis={[{ label: 'Default Width', value: companySettings.printerWidth, icon: Printer }]}
      columns={[
        { key: 'name', label: 'Printer Profile' },
        { key: 'type', label: 'Format' },
        { key: 'interface', label: 'Interface' },
        { key: 'branch', label: 'Scope' },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
    />
  );
}
