import { ShoppingCart } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function PurchaseApproval() {
  const { purchases, updatePurchaseStatus, filterByBranch, getBranchName } = useErp();
  const rows = filterByBranch(purchases);

  return (
    <SimplePage
      moduleName="Approval Management"
      title="Purchase Approval"
      subtitle="Authorize supplier purchase entries and incoming stock orders"
      exportName="purchase-approvals.csv"
      kpis={[{ label: 'Pending Purchases', value: rows.filter((r) => r.status === 'Pending').length, icon: ShoppingCart }]}
      columns={[
        { key: 'id', label: 'Purchase #' },
        { key: 'vendorName', label: 'Supplier' },
        { key: 'productName', label: 'Item' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'totalAmount', label: 'Amount', numeric: true, render: (r) => formatINR(r.totalAmount) },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        {
          key: 'actions',
          label: 'Decision',
          render: (r) =>
            r.status === 'Pending' ? (
              <div style={{ display: 'flex', gap: '6px' }}>
                <button type="button" className="pos-btn pos-btn-primary pos-btn-sm" onClick={() => updatePurchaseStatus(r.id, 'Approved')}>Approve</button>
                <button type="button" className="pos-btn pos-btn-danger pos-btn-sm" onClick={() => updatePurchaseStatus(r.id, 'Rejected')}>Reject</button>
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
