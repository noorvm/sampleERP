import { Receipt } from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function BranchGstin() {
  const { branches } = useErp();

  return (
    <SimplePage
      moduleName="Branch Management"
      title="Branch GSTIN"
      subtitle="State-wise GSTIN numbers and bank settlement accounts per branch"
      exportName="branch-gstin.csv"
      kpis={[{ label: 'GST Registered Branches', value: branches.length, icon: Receipt }]}
      columns={[
        { key: 'branchCode', label: 'Code' },
        { key: 'name', label: 'Branch Name' },
        { key: 'gstin', label: 'GSTIN' },
        { key: 'state', label: 'State' },
        { key: 'bankName', label: 'Settlement Bank' },
        { key: 'upiId', label: 'UPI VPA' },
        { key: 'status', label: 'Status', render: () => <StatusBadge status="Active" /> },
      ]}
      rows={branches}
    />
  );
}
