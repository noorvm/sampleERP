import { AlertCircle } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import { sortByPaymentStatus } from '../../utils/statusSort';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function CustomerOutstanding() {
  const { customers, filterByBranch, getBranchName } = useErp();
  const rows = sortByPaymentStatus(
    filterByBranch(customers)
      .filter((c) => c.outstanding > 0)
      .map((c) => ({
        ...c,
        status: c.outstanding > c.creditLimit ? 'Overdue' : 'Due',
      }))
  );

  return (
    <SimplePage
      moduleName="Customer Management"
      title="Customer Outstanding"
      subtitle="Pending customer receivables requiring collection follow-up"
      exportName="customer-outstanding.csv"
      kpis={[
        { label: 'Accounts Due', value: rows.length, icon: AlertCircle },
        { label: 'Total Pending', value: formatINR(rows.reduce((s, r) => s + r.outstanding, 0)) },
      ]}
      columns={[
        { key: 'name', label: 'Customer' },
        { key: 'phone', label: 'Phone' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'openingBalance', label: 'Opening Bal', numeric: true, render: (r) => formatINR(r.openingBalance) },
        { key: 'outstanding', label: 'Outstanding', numeric: true, render: (r) => formatINR(r.outstanding) },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
    />
  );
}
