import { Shield } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function CreditLimit() {
  const { customers, filterByBranch, getBranchName } = useErp();
  const rows = filterByBranch(customers).map((c) => ({
    ...c,
    availableCredit: Math.max(0, c.creditLimit - c.outstanding),
    utilization: c.creditLimit > 0 ? `${Math.round((c.outstanding / c.creditLimit) * 100)}%` : '0%',
    status: c.outstanding >= c.creditLimit ? 'Overdue' : 'Active',
  }));

  return (
    <SimplePage
      moduleName="Customer Management"
      title="Credit Limit"
      subtitle="Customer credit caps, utilization %, and remaining headroom"
      exportName="customer-credit-limits.csv"
      kpis={[{ label: 'Monitored Accounts', value: rows.length, icon: Shield }]}
      columns={[
        { key: 'name', label: 'Customer' },
        { key: 'customerType', label: 'Segment' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'creditLimit', label: 'Credit Limit', numeric: true, render: (r) => formatINR(r.creditLimit) },
        { key: 'outstanding', label: 'Used', numeric: true, render: (r) => formatINR(r.outstanding) },
        { key: 'availableCredit', label: 'Available', numeric: true, render: (r) => formatINR(r.availableCredit) },
        { key: 'utilization', label: 'Utilization' },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
    />
  );
}
