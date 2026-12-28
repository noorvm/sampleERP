import { Calendar } from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function FinancialYear() {
  const { companySettings } = useErp();
  const rows = [
    { id: 'FY-2627', fy: '2026-2027', start: '2026-04-01', end: '2027-03-31', status: 'Active' },
    { id: 'FY-2526', fy: '2025-2026', start: '2025-04-01', end: '2026-03-31', status: 'Closed' },
  ];

  return (
    <SimplePage
      moduleName="Settings & Configuration"
      title="Financial Year"
      subtitle="Active accounting fiscal period and book-closing schedule"
      kpis={[{ label: 'Current FY', value: companySettings.financialYear, icon: Calendar }]}
      columns={[
        { key: 'fy', label: 'Financial Year' },
        { key: 'start', label: 'Start Date' },
        { key: 'end', label: 'End Date' },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
    />
  );
}
