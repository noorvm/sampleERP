import { useNavigate } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function WhatsappIntegration() {
  const navigate = useNavigate();
  const { companySettings, updateCompanySettings } = useErp();

  return (
    <SimplePage
      moduleName="Settings & Configuration"
      title="WhatsApp Integration"
      subtitle="Automated PDF invoice dispatch and payment reminders over WhatsApp"
      headerActions={
        <button
          type="button"
          className="pos-btn pos-btn-primary pos-btn-sm"
          onClick={() => navigate('/whatsapp')}
        >
          Open WhatsApp Web Hub
        </button>
      }
      kpis={[
        { label: 'WhatsApp Status', value: companySettings.whatsappEnabled ? 'Enabled' : 'Disabled', icon: MessageCircle },
      ]}
      topSection={
        <div className="pos-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
          <div>
            <div className="card-title">Auto-send Sales Invoices via WhatsApp</div>
            <div className="card-subtitle">Send digital invoice link upon POS checkout</div>
          </div>
          <button
            type="button"
            className={`pos-btn ${companySettings.whatsappEnabled ? 'pos-btn-primary' : 'pos-btn-outline'}`}
            onClick={() => updateCompanySettings({ whatsappEnabled: !companySettings.whatsappEnabled })}
          >
            {companySettings.whatsappEnabled ? 'Enabled (Click to Disable)' : 'Enable Integration'}
          </button>
        </div>
      }
      columns={[
        { key: 'trigger', label: 'Event Trigger' },
        { key: 'template', label: 'Message Template' },
        { key: 'status', label: 'Status', render: () => <StatusBadge status={companySettings.whatsappEnabled ? 'Active' : 'Pending'} /> },
      ]}
      rows={[
        { id: 'W-1', trigger: 'POS Invoice Created', template: 'Thank you for shopping with SkyeByte...' },
        { id: 'W-2', trigger: 'Payment Due Reminder', template: 'Gentle reminder for invoice balance...' },
      ]}
    />
  );
}
