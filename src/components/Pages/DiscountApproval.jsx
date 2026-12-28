import { Percent } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function DiscountApproval() {
  const { approvals, updateApprovalStatus, filterByBranch, getBranchName } = useErp();
  const rows = filterByBranch(approvals).filter((a) => a.category === 'Discount');

  return (
    <SimplePage
      moduleName="Approval Management"
      title="Discount Approval"
      subtitle="Approve special customer or bulk invoice discount requests"
      exportName="discount-approvals.csv"
      kpis={[{ label: 'Pending Discounts', value: rows.filter((r) => r.status === 'Pending').length, icon: Percent }]}
      columns={[
        { key: 'refNo', label: 'Invoice #' },
        { key: 'party', label: 'Customer' },
        { key: 'detail', label: 'Discount Terms' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'amount', label: 'Discount Value', numeric: true, render: (r) => formatINR(r.amount) },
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
