import { Repeat } from 'lucide-react';
import { formatINR } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function ReverseCharge() {
  const rows = [
    { id: 'RCM-101', date: '2026-12-09', vendor: 'Kerala Freight & GTA Logistics', service: 'Goods Transport Agency (GTA)', taxable: 12500, rcmRate: '5%', tax: 625, status: 'Paid' },
    { id: 'RCM-102', date: '2026-12-04', vendor: 'Adv. Harish & Associates', service: 'Legal Consultancy Services', taxable: 15000, rcmRate: '18%', tax: 2700, status: 'Pending' },
  ];

  return (
    <SimplePage
      moduleName="GST & Tax Management"
      title="Reverse Charge (RCM)"
      subtitle="Inward supplies liable for tax under Reverse Charge Mechanism"
      exportName="reverse-charge-rcm.csv"
      kpis={[
        { label: 'RCM Vouchers', value: rows.length, icon: Repeat },
        { label: 'Total RCM Liability', value: formatINR(rows.reduce((s, r) => s + r.tax, 0)) },
      ]}
      columns={[
        { key: 'id', label: 'RCM Ref' },
        { key: 'date', label: 'Date' },
        { key: 'vendor', label: 'Unregistered / GTA Supplier' },
        { key: 'service', label: 'Supply Description' },
        { key: 'taxable', label: 'Taxable', numeric: true, render: (r) => formatINR(r.taxable) },
        { key: 'rcmRate', label: 'RCM %' },
        { key: 'tax', label: 'Tax Payable', numeric: true, render: (r) => formatINR(r.tax) },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
    />
  );
}
