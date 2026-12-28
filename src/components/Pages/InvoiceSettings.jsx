import { useState } from 'react';
import { FileText } from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';

export default function InvoiceSettings() {
  const { companySettings, updateCompanySettings } = useErp();
  const [invoiceFooter, setInvoiceFooter] = useState(companySettings.invoiceFooter);
  const [storeUpiId, setStoreUpiId] = useState(companySettings.storeUpiId);
  const [notice, setNotice] = useState('');

  const handleSave = (e) => {
    e.preventDefault();
    updateCompanySettings({ invoiceFooter, storeUpiId });
    setNotice('Invoice footer and UPI QR settings updated.');
  };

  return (
    <SimplePage
      moduleName="Settings & Configuration"
      title="Invoice Settings"
      subtitle="Configure invoice terms, footer declaration, and payment UPI QR"
      kpis={[{ label: 'Store UPI ID', value: companySettings.storeUpiId, icon: FileText }]}
      topSection={
        <div className="pos-card">
          {notice && <div className="alert-banner" style={{ marginBottom: '12px' }}>{notice}</div>}
          <form onSubmit={handleSave} className="form-grid">
            <div>
              <label className="pos-label">Store UPI ID</label>
              <input className="pos-input" value={storeUpiId} onChange={(e) => setStoreUpiId(e.target.value)} />
            </div>
            <div>
              <label className="pos-label">Invoice Footer Declaration</label>
              <input className="pos-input" value={invoiceFooter} onChange={(e) => setInvoiceFooter(e.target.value)} />
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end' }}>
              <button type="submit" className="pos-btn pos-btn-primary">Save Invoice Settings</button>
            </div>
          </form>
        </div>
      }
    />
  );
}
