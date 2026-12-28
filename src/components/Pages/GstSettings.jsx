import { useState } from 'react';
import { Receipt } from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';

export default function GstSettings() {
  const { companySettings, updateCompanySettings } = useErp();
  const [gstNumber, setGstNumber] = useState(companySettings.gstNumber);
  const [stateCode, setStateCode] = useState(companySettings.stateCode);
  const [notice, setNotice] = useState('');

  const handleSave = (e) => {
    e.preventDefault();
    updateCompanySettings({ gstNumber, stateCode });
    setNotice('GST configuration saved.');
  };

  return (
    <SimplePage
      moduleName="Settings & Configuration"
      title="GST Settings"
      subtitle="Default GSTIN, home state code, and tax invoice compliance rules"
      kpis={[{ label: 'GSTIN', value: companySettings.gstNumber, icon: Receipt }]}
      topSection={
        <div className="pos-card">
          {notice && <div className="alert-banner" style={{ marginBottom: '12px' }}>{notice}</div>}
          <form onSubmit={handleSave} className="form-grid">
            <div>
              <label className="pos-label">Primary GSTIN</label>
              <input className="pos-input" value={gstNumber} onChange={(e) => setGstNumber(e.target.value)} />
            </div>
            <div>
              <label className="pos-label">Place of Supply State Code</label>
              <input className="pos-input" value={stateCode} onChange={(e) => setStateCode(e.target.value)} />
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end' }}>
              <button type="submit" className="pos-btn pos-btn-primary">Save GST Settings</button>
            </div>
          </form>
        </div>
      }
    />
  );
}
