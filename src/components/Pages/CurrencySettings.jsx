import { Coins } from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function CurrencySettings() {
  const { companySettings } = useErp();
  const rows = [
    { id: 'C-1', code: 'INR', symbol: '₹', name: 'Indian Rupee', format: 'en-IN (1,00,000.00)', status: 'Active' },
    { id: 'C-2', code: 'AED', symbol: 'د.إ', name: 'UAE Dirham', format: 'en-AE', status: 'Inactive' },
    { id: 'C-3', code: 'USD', symbol: '$', name: 'US Dollar', format: 'en-US', status: 'Inactive' },
  ];

  return (
    <SimplePage
      moduleName="Settings & Configuration"
      title="Currency Settings"
      subtitle="Base reporting currency and Indian number formatting preferences"
      kpis={[{ label: 'Base Currency', value: companySettings.currency, icon: Coins }]}
      columns={[
        { key: 'code', label: 'Code' },
        { key: 'symbol', label: 'Symbol' },
        { key: 'name', label: 'Currency' },
        { key: 'format', label: 'Number Grouping' },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
    />
  );
}
