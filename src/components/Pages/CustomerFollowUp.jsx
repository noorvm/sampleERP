import { PhoneCall } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';

export default function CustomerFollowUp() {
  const { customers, filterByBranch, getBranchName } = useErp();
  const rows = filterByBranch(customers);

  return (
    <SimplePage
      moduleName="Customer Management"
      title="Customer Follow-up"
      subtitle="Payment reminder schedule and account manager notes"
      exportName="customer-follow-up.csv"
      kpis={[{ label: 'Scheduled Follow-ups', value: rows.length, icon: PhoneCall }]}
      columns={[
        { key: 'name', label: 'Customer' },
        { key: 'phone', label: 'Contact' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'lastFollowUp', label: 'Last Contact' },
        { key: 'outstanding', label: 'Due Balance', numeric: true, render: (r) => formatINR(r.outstanding) },
        { key: 'notes', label: 'Remarks' },
      ]}
      rows={rows}
    />
  );
}
