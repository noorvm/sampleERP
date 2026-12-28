import { FileCheck } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function InvoiceApproval() {
  const { approvals, updateApprovalStatus, filterByBranch, getBranchName } = useErp();
  const rows = filterByBranch(approvals).filter((a) => a.category === 'Invoice');

  return (
    <SimplePage
      moduleName="Approval Management"
      title="Invoice Approval"
      subtitle="Review high-value or credit sales invoices before final release"
      exportName="invoice-approvals.csv"
      kpis={[{ label: 'Pending Invoices', value: rows.filter((r) => r.status === 'Pending').length, icon: FileCheck }]}
      columns={[
        { key: 'refNo', label: 'Invoice #' },
        { key: 'party', label: 'Customer' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'requestedBy', label: 'Requested By' },
        { key: 'amount', label: 'Amount', numeric: true, render: (r) => formatINR(r.amount) },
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
