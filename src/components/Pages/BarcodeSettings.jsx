import { Barcode } from 'lucide-react';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function BarcodeSettings() {
  const rows = [
    { id: 'B-1', symbology: 'EAN-13', labelSize: '50mm x 25mm', showMrp: 'Yes', showSku: 'Yes', status: 'Active' },
    { id: 'B-2', symbology: 'CODE-128', labelSize: '38mm x 25mm', showMrp: 'Yes', showSku: 'Yes', status: 'Active' },
  ];

  return (
    <SimplePage
      moduleName="Settings & Configuration"
      title="Barcode Settings"
      subtitle="Sticker dimensions, barcode symbology, and MRP label formatting"
      kpis={[{ label: 'Label Profiles', value: rows.length, icon: Barcode }]}
      columns={[
        { key: 'symbology', label: 'Symbology' },
        { key: 'labelSize', label: 'Label Size' },
        { key: 'showMrp', label: 'Print MRP' },
        { key: 'showSku', label: 'Print SKU' },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
    />
  );
}
