import { Users } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';

export default function CustomerReports() {
  const { customers, filterByBranch, getBranchName } = useErp();
  const rows = filterByBranch(customers);

  return (
    <SimplePage
      moduleName="Reports & Analytics"
      title="Customer Reports"
      subtitle="Customer exposure, credit utilization, and segment breakdown"
      exportName="customer-report.csv"
      kpis={[
        { label: 'Customers', value: rows.length, icon: Users },
        { label: 'Receivables', value: formatINR(rows.reduce((s, r) => s + r.outstanding, 0)) },
      ]}
      columns={[
        { key: 'name', label: 'Customer' },
        { key: 'customerType', label: 'Segment' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'creditLimit', label: 'Credit Limit', numeric: true, render: (r) => formatINR(r.creditLimit) },
        { key: 'outstanding', label: 'Outstanding', numeric: true, render: (r) => formatINR(r.outstanding) },
      ]}
      rows={rows}
    />
  );
}
