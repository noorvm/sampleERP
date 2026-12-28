import { FileText } from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function A4InvoiceTemplate() {
  const { companySettings } = useErp();
  const rows = [
    { id: 'TPL-1', template: 'SkyeByte Standard GST A4', hsnColumn: 'Enabled', gstBreakup: 'CGST + SGST / IGST', upiQr: 'Enabled', status: 'Active' },
    { id: 'TPL-2', template: 'B2B Institutional Letterhead', hsnColumn: 'Enabled', gstBreakup: 'Full Tax Summary', upiQr: 'Bank + UPI', status: 'Active' },
  ];

  return (
    <SimplePage
      moduleName="Settings & Configuration"
      title="A4 Invoice Template"
      subtitle={`Print layout options for ${companySettings.companyName} A4 tax invoices`}
      kpis={[{ label: 'Available Templates', value: rows.length, icon: FileText }]}
      columns={[
        { key: 'template', label: 'Template Name' },
        { key: 'hsnColumn', label: 'HSN Column' },
        { key: 'gstBreakup', label: 'GST Breakup' },
        { key: 'upiQr', label: 'Payment QR' },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
    />
  );
}
