import { Building2 } from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function GstRegistrationDetails() {
  const { branches, companySettings } = useErp();
  const rows = branches.map((b) => ({
    id: b.id,
    branchCode: b.branchCode,
    branchName: b.name,
    gstin: b.gstin,
    state: b.state,
    regType: 'Regular Taxpayer',
    status: 'Active',
  }));

  return (
    <SimplePage
      moduleName="GST & Tax Management"
      title="GST Registration Details"
      subtitle={`${companySettings.companyName} — Head Office GSTIN: ${companySettings.gstNumber}`}
      exportName="gst-registrations.csv"
      kpis={[
        { label: 'Registered Branches', value: rows.length, icon: Building2 },
        { label: 'Corporate PAN', value: companySettings.panNumber },
        { label: 'Home State Code', value: companySettings.stateCode },
      ]}
      columns={[
        { key: 'branchCode', label: 'Branch Code' },
        { key: 'branchName', label: 'Branch Name' },
        { key: 'gstin', label: 'GSTIN' },
        { key: 'state', label: 'State' },
        { key: 'regType', label: 'Registration Type' },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
    />
  );
}
