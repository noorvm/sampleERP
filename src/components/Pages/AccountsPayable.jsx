import { Truck } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function AccountsPayable() {
  const { suppliers, filterByBranch, getBranchName } = useErp();
  const rows = filterByBranch(suppliers).map((s) => {
    const payable = Math.max(0, s.openingBalance + s.totalPurchases - s.paidAmount);
    return {
      ...s,
      payable,
      status: payable === 0 ? 'Paid' : 'Due',
    };
  });

  return (
    <SimplePage
      moduleName="Accounts & Finance"
      title="Accounts Payable"
      subtitle="Supplier payables, credit days, and net outstanding dues"
      exportName="accounts-payable.csv"
      kpis={[
        { label: 'Total Payable', value: formatINR(rows.reduce((s, r) => s + r.payable, 0)), icon: Truck },
        { label: 'Active Vendors', value: rows.length },
      ]}
      columns={[
        { key: 'name', label: 'Supplier' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'creditDays', label: 'Terms', render: (r) => `${r.creditDays} Days` },
        { key: 'totalPurchases', label: 'Billed', numeric: true, render: (r) => formatINR(r.totalPurchases) },
        { key: 'paidAmount', label: 'Paid', numeric: true, render: (r) => formatINR(r.paidAmount) },
        { key: 'payable', label: 'Net Payable', numeric: true, render: (r) => formatINR(r.payable) },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
    />
  );
}
