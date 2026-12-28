import { useState } from 'react';
import { Palette } from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';

export default function LogoBranding() {
  const { companySettings, updateCompanySettings } = useErp();
  const [shortName, setShortName] = useState(companySettings.shortName);
  const [notice, setNotice] = useState('');

  const handleSave = (e) => {
    e.preventDefault();
    updateCompanySettings({ shortName });
    setNotice('Brand display name updated.');
  };

  return (
    <SimplePage
      moduleName="Settings & Configuration"
      title="Logo & Branding"
      subtitle="Customize ERP header brand mark, invoice header title, and theme identity"
      kpis={[{ label: 'Active Brand', value: companySettings.shortName, icon: Palette }]}
      topSection={
        <div className="pos-card">
          {notice && <div className="alert-banner" style={{ marginBottom: '12px' }}>{notice}</div>}
          <form onSubmit={handleSave} className="form-grid">
            <div>
              <label className="pos-label">Brand Display Title</label>
              <input className="pos-input" value={shortName} onChange={(e) => setShortName(e.target.value)} />
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end' }}>
              <button type="submit" className="pos-btn pos-btn-primary">Save Branding</button>
            </div>
          </form>
        </div>
      }
    />
  );
}
