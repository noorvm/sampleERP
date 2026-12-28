import { useState } from 'react';
import { Hash } from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';

export default function InvoiceNumberSeries() {
  const { companySettings, updateCompanySettings } = useErp();
  const [prefix, setPrefix] = useState(companySettings.invoicePrefix);
  const [notice, setNotice] = useState('');

  const rows = [
    { id: 'S-1', docType: 'Sales Tax Invoice', prefix, nextNo: 2490, sample: `${prefix}2490` },
    { id: 'S-2', docType: 'Purchase Order', prefix: 'PO-2026-', nextNo: 425, sample: 'PO-2026-425' },
    { id: 'S-3', docType: 'Goods Received Note', prefix: 'GRN-2026-', nextNo: 325, sample: 'GRN-2026-325' },
  ];

  const handleSave = (e) => {
    e.preventDefault();
    updateCompanySettings({ invoicePrefix: prefix });
    setNotice(`Sales invoice prefix updated to "${prefix}".`);
  };

  return (
    <SimplePage
      moduleName="Settings & Configuration"
      title="Invoice Number Series"
      subtitle="Auto-incrementing document numbering prefixes for invoices and vouchers"
      kpis={[{ label: 'Sales Prefix', value: companySettings.invoicePrefix, icon: Hash }]}
      topSection={
        <div className="pos-card">
          {notice && <div className="alert-banner" style={{ marginBottom: '12px' }}>{notice}</div>}
          <form onSubmit={handleSave} className="form-grid">
            <div>
              <label className="pos-label">Sales Invoice Prefix</label>
              <input className="pos-input" value={prefix} onChange={(e) => setPrefix(e.target.value)} />
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end' }}>
              <button type="submit" className="pos-btn pos-btn-primary">Update Prefix</button>
            </div>
          </form>
        </div>
      }
      columns={[
        { key: 'docType', label: 'Document Type' },
        { key: 'prefix', label: 'Prefix' },
        { key: 'nextNo', label: 'Next Sequence', numeric: true },
        { key: 'sample', label: 'Preview' },
      ]}
      rows={rows}
    />
  );
}
