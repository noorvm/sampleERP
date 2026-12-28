import { CheckSquare } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function BankReconciliation() {
  const { ledgerEntries, filterByBranch, getBranchName } = useErp();
  const rows = filterByBranch(ledgerEntries)
    .filter((e) => e.mode !== 'Cash' && e.mode !== 'Journal')
    .map((e, i) => ({
      ...e,
      bankDate: e.date,
      status: i === 0 ? 'Pending' : 'Matched',
    }));

  return (
    <SimplePage
      moduleName="Accounts & Finance"
      title="Bank Reconciliation"
      subtitle="Match ERP bank book postings with bank statement clearing dates"
      exportName="bank-reconciliation.csv"
      kpis={[
        { label: 'Matched Entries', value: rows.filter((r) => r.status === 'Matched').length, icon: CheckSquare },
        { label: 'Unreconciled', value: rows.filter((r) => r.status === 'Pending').length },
      ]}
      columns={[
        { key: 'voucherNo', label: 'Ref #' },
        { key: 'date', label: 'Book Date' },
        { key: 'bankDate', label: 'Bank Date' },
        { key: 'account', label: 'Particulars' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'debit', label: 'Debit', numeric: true, render: (r) => formatINR(r.debit) },
        { key: 'credit', label: 'Credit', numeric: true, render: (r) => formatINR(r.credit) },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
    />
  );
}
