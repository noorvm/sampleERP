import { AlertCircle } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function OutstandingReports() {
  const { customers, suppliers, filterByBranch } = useErp();
  const customerDues = filterByBranch(customers)
    .filter((c) => c.outstanding > 0)
    .map((c) => ({ id: c.id, partyType: 'Customer (Receivable)', name: c.name, amount: c.outstanding, status: 'Due' }));
  const supplierDues = filterByBranch(suppliers)
    .map((s) => ({
      id: s.id,
      partyType: 'Supplier (Payable)',
      name: s.name,
      amount: Math.max(0, s.openingBalance + s.totalPurchases - s.paidAmount),
      status: 'Due',
    }))
    .filter((s) => s.amount > 0);
  const rows = [...customerDues, ...supplierDues];

  return (
    <SimplePage
      moduleName="Reports & Analytics"
      title="Outstanding Reports"
      subtitle="Combined receivable and payable aging register"
      exportName="outstanding-report.csv"
      kpis={[
        { label: 'Total Receivables', value: formatINR(customerDues.reduce((s, r) => s + r.amount, 0)), icon: AlertCircle },
        { label: 'Total Payables', value: formatINR(supplierDues.reduce((s, r) => s + r.amount, 0)) },
      ]}
      columns={[
        { key: 'partyType', label: 'Ledger Type' },
        { key: 'name', label: 'Party Name' },
        { key: 'amount', label: 'Outstanding', numeric: true, render: (r) => formatINR(r.amount) },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
    />
  );
}
