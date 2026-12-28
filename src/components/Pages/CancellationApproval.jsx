import { XCircle } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function CancellationApproval() {
  const { approvals, updateApprovalStatus, filterByBranch, getBranchName } = useErp();
  const rows = filterByBranch(approvals).filter((a) => a.category === 'Cancellation');

  return (
    <SimplePage
      moduleName="Approval Management"
      title="Cancellation Approval"
      subtitle="Verify and authorize voided invoices or cancelled purchase orders"
      exportName="cancellation-approvals.csv"
      kpis={[{ label: 'Cancellation Requests', value: rows.length, icon: XCircle }]}
      columns={[
        { key: 'refNo', label: 'Document #' },
        { key: 'party', label: 'Party' },
        { key: 'detail', label: 'Reason' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'amount', label: 'Value', numeric: true, render: (r) => formatINR(r.amount) },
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
