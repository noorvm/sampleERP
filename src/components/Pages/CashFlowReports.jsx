import { Activity } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';

export default function CashFlowReports() {
  const { ledgerEntries, filterByBranch, getBranchName } = useErp();
  const rows = filterByBranch(ledgerEntries);

  return (
    <SimplePage
      moduleName="Reports & Analytics"
      title="Cash Flow Reports"
      subtitle="Voucher-level cash and bank inflows vs outflows"
      exportName="cash-flow-report.csv"
      kpis={[
        { label: 'Total Inflows', value: formatINR(rows.reduce((s, r) => s + r.credit, 0)), icon: Activity },
        { label: 'Total Outflows', value: formatINR(rows.reduce((s, r) => s + r.debit, 0)) },
      ]}
      columns={[
        { key: 'date', label: 'Date' },
        { key: 'voucherNo', label: 'Voucher #' },
        { key: 'type', label: 'Type' },
        { key: 'account', label: 'Particulars' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'credit', label: 'Inflow', numeric: true, render: (r) => formatINR(r.credit) },
        { key: 'debit', label: 'Outflow', numeric: true, render: (r) => formatINR(r.debit) },
      ]}
      rows={rows}
    />
  );
}
