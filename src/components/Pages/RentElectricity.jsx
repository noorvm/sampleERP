import { Zap } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function RentElectricity() {
  const { expenses, filterByBranch, getBranchName } = useErp();
  const rows = filterByBranch(expenses).filter((e) => e.category === 'Rent & Electricity');

  return (
    <SimplePage
      moduleName="Expense Management"
      title="Rent & Electricity"
      subtitle="Showroom lease payments, electricity bills, and generator backup fuel"
      exportName="rent-electricity-expenses.csv"
      kpis={[{ label: 'Facility Bills', value: formatINR(rows.reduce((s, r) => s + r.amount, 0)), icon: Zap }]}
      columns={[
        { key: 'id', label: 'ID' },
        { key: 'date', label: 'Date' },
        { key: 'title', label: 'Utility / Rent' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'reference', label: 'Reference' },
        { key: 'amount', label: 'Amount', numeric: true, render: (r) => formatINR(r.amount) },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
    />
  );
}
