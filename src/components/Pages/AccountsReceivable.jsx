import { Users } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import { sortByPaymentStatus } from '../../utils/statusSort';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function AccountsReceivable() {
  const { customers, filterByBranch, getBranchName } = useErp();
  const rows = sortByPaymentStatus(
    filterByBranch(customers).map((c) => ({
      ...c,
      status: c.outstanding === 0 ? 'Paid' : c.outstanding > c.creditLimit ? 'Overdue' : 'Due',
    }))
  );

  return (
    <SimplePage
      moduleName="Accounts & Finance"
      title="Accounts Receivable"
      subtitle="Customer outstanding balances, credit limits, and collection aging"
      exportName="accounts-receivable.csv"
      kpis={[
        { label: 'Total Receivable', value: formatINR(rows.reduce((s, r) => s + r.outstanding, 0)), icon: Users },
        { label: 'Accounts With Balance', value: rows.filter((r) => r.outstanding > 0).length },
      ]}
      columns={[
        { key: 'name', label: 'Customer' },
        { key: 'customerType', label: 'Segment' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'creditLimit', label: 'Credit Limit', numeric: true, render: (r) => formatINR(r.creditLimit) },
        { key: 'outstanding', label: 'Receivable', numeric: true, render: (r) => formatINR(r.outstanding) },
        { key: 'lastFollowUp', label: 'Last Follow-up' },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
    />
  );
}
