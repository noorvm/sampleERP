import { Clock } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function PendingPurchases() {
  const { purchases, updatePurchaseStatus, filterByBranch, getBranchName } = useErp();
  const rows = filterByBranch(purchases);
  const pendingCount = rows.filter((r) => r.status === 'Pending').length;

  return (
    <SimplePage
      moduleName="Purchase Management"
      title="Pending Purchases"
      subtitle="Review and approve or reject pending purchase entries"
      exportName="pending-purchases.csv"
      kpis={[
        { label: 'Pending Approvals', value: pendingCount, icon: Clock, color: '#b45309' },
        {
          label: 'Pending Value',
          value: formatINR(rows.filter((r) => r.status === 'Pending').reduce((s, r) => s + r.totalAmount, 0)),
        },
      ]}
      columns={[
        { key: 'id', label: 'Ref ID' },
        { key: 'date', label: 'Date' },
        { key: 'vendorName', label: 'Supplier' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'productName', label: 'Product' },
        { key: 'totalAmount', label: 'Total', numeric: true, render: (r) => formatINR(r.totalAmount) },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        {
          key: 'actions',
          label: 'Actions',
          render: (r) =>
            r.status === 'Pending' ? (
              <div style={{ display: 'flex', gap: '6px' }}>
                <button
                  type="button"
                  className="pos-btn pos-btn-primary pos-btn-sm"
                  onClick={() => updatePurchaseStatus(r.id, 'Approved')}
                >
                  Approve
                </button>
                <button
                  type="button"
                  className="pos-btn pos-btn-danger pos-btn-sm"
                  onClick={() => updatePurchaseStatus(r.id, 'Rejected')}
                >
                  Reject
                </button>
              </div>
            ) : (
              <span style={{ color: '#64748b', fontSize: '12px' }}>Reviewed</span>
            ),
        },
      ]}
      rows={rows}
      filterField="status"
      filterLabel="All Statuses"
      filterOptions={['Pending', 'Approved', 'Rejected']}
    />
  );
}
