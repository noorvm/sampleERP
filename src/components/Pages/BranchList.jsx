import { Building2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function BranchList() {
  const navigate = useNavigate();
  const { branches } = useErp();

  return (
    <SimplePage
      moduleName="Branch Management"
      title="Branch List"
      subtitle="Active retail showrooms, billing counters, and regional hubs"
      exportName="branches.csv"
      headerActions={
        <button type="button" className="pos-btn pos-btn-primary pos-btn-sm" onClick={() => navigate('/branches/add')}>
          + Add Branch
        </button>
      }
      kpis={[{ label: 'Total Branches', value: branches.length, icon: Building2 }]}
      columns={[
        { key: 'branchCode', label: 'Code' },
        { key: 'name', label: 'Branch Name' },
        { key: 'city', label: 'City' },
        { key: 'state', label: 'State' },
        { key: 'phone', label: 'Contact' },
        { key: 'gstin', label: 'GSTIN' },
        { key: 'status', label: 'Status', render: () => <StatusBadge status="Active" /> },
      ]}
      rows={branches}
    />
  );
}
