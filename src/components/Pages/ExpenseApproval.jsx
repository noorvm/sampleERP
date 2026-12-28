import { CheckCircle } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function ExpenseApproval() {
  const { expenses, updateExpenseStatus, filterByBranch, getBranchName } = useErp();
  const rows = filterByBranch(expenses);

  return (
    <SimplePage
      moduleName="Expense Management"
      title="Expense Approval"
      subtitle="Approve or reject staff and branch expense claims"
      exportName="expense-approvals.csv"
      kpis={[
        { label: 'Pending Claims', value: rows.filter((r) => r.status === 'Pending').length, icon: CheckCircle },
        { label: 'Pending Value', value: formatINR(rows.filter((r) => r.status === 'Pending').reduce((s, r) => s + r.amount, 0)) },
      ]}
      columns={[
        { key: 'id', label: 'Claim #' },
        { key: 'date', label: 'Date' },
        { key: 'title', label: 'Description' },
        { key: 'category', label: 'Category' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'submittedBy', label: 'Submitted By' },
        { key: 'amount', label: 'Amount', numeric: true, render: (r) => formatINR(r.amount) },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        {
          key: 'actions',
          label: 'Decision',
          render: (r) =>
            r.status === 'Pending' ? (
              <div style={{ display: 'flex', gap: '6px' }}>
                <button type="button" className="pos-btn pos-btn-primary pos-btn-sm" onClick={() => updateExpenseStatus(r.id, 'Approved')}>
                  Approve
                </button>
                <button type="button" className="pos-btn pos-btn-danger pos-btn-sm" onClick={() => updateExpenseStatus(r.id, 'Rejected')}>
                  Reject
                </button>
              </div>
            ) : (
              <span style={{ color: '#64748b', fontSize: '12px' }}>Processed</span>
            ),
        },
      ]}
      rows={rows}
      filterField="status"
      filterLabel="All Claims"
      filterOptions={['Pending', 'Approved', 'Rejected']}
    />
  );
}
