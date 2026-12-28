import { useState } from 'react';
import { Printer } from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';

export default function ThermalPrinter() {
  const { companySettings, updateCompanySettings } = useErp();
  const [width, setWidth] = useState(companySettings.printerWidth);
  const [notice, setNotice] = useState('');

  const handleSave = (e) => {
    e.preventDefault();
    updateCompanySettings({ printerWidth: width });
    setNotice(`Thermal receipt format set to ${width}.`);
  };

  return (
    <SimplePage
      moduleName="Settings & Configuration"
      title="Thermal Printer"
      subtitle="Configure 80mm / 58mm POS thermal roll width and cash drawer kick"
      kpis={[{ label: 'Roll Width', value: companySettings.printerWidth, icon: Printer }]}
      topSection={
        <div className="pos-card">
          {notice && <div className="alert-banner" style={{ marginBottom: '12px' }}>{notice}</div>}
          <form onSubmit={handleSave} className="form-grid">
            <div>
              <label className="pos-label">Thermal Paper Width</label>
              <select className="pos-select" value={width} onChange={(e) => setWidth(e.target.value)}>
                <option value="80mm Thermal">80mm Thermal</option>
                <option value="58mm Thermal">58mm Thermal</option>
              </select>
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end' }}>
              <button type="submit" className="pos-btn pos-btn-primary">Save Thermal Config</button>
            </div>
          </form>
        </div>
      }
    />
  );
}
