import { Shield } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function CreditLimitApproval() {
  const { approvals, updateApprovalStatus, filterByBranch, getBranchName } = useErp();
  const rows = filterByBranch(approvals).filter((a) => a.category === 'Credit Limit');

  return (
    <SimplePage
      moduleName="Approval Management"
      title="Credit Limit Approval"
      subtitle="Approve B2B / institutional customer credit ceiling upgrades"
      exportName="credit-limit-approvals.csv"
      kpis={[{ label: 'Pending Credit Requests', value: rows.filter((r) => r.status === 'Pending').length, icon: Shield }]}
      columns={[
        { key: 'refNo', label: 'Request #' },
        { key: 'party', label: 'Customer' },
        { key: 'detail', label: 'Requested Change' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'amount', label: 'New Limit', numeric: true, render: (r) => formatINR(r.amount) },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        {
          key: 'actions',
          label: 'Decision',
          render: (r) =>
            r.status === 'Pending' ? (
              <div style={{ display: 'flex', gap: '6px' }}>
                <button type="button" className="pos-btn pos-btn-primary pos-btn-sm" onClick={() => updateApprovalStatus(r.id, 'Approved')}>Approve</button>
                <button type="button" className="pos-btn pos-btn-danger pos-btn-sm" onClick={() => updateApprovalStatus(r.id, 'Rejected')}>Reject</button>
              </div>
            ) : (
              <span style={{ color: '#64748b', fontSize: '12px' }}>Processed</span>
            ),
        },
      ]}
      rows={rows}
    />
  );
}
