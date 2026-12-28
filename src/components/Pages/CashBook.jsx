import { Banknote } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';

export default function CashBook() {
  const { ledgerEntries, filterByBranch, getBranchName } = useErp();
  const rows = filterByBranch(ledgerEntries).filter((e) => e.mode === 'Cash');

  return (
    <SimplePage
      moduleName="Accounts & Finance"
      title="Cash Book"
      subtitle="Daily cash receipts and cash disbursements across branch counters"
      exportName="cash-book.csv"
      kpis={[
        { label: 'Cash Entries', value: rows.length, icon: Banknote },
        { label: 'Total Cash In', value: formatINR(rows.reduce((s, r) => s + r.credit, 0)) },
        { label: 'Total Cash Out', value: formatINR(rows.reduce((s, r) => s + r.debit, 0)) },
      ]}
      columns={[
        { key: 'date', label: 'Date' },
        { key: 'voucherNo', label: 'Voucher #' },
        { key: 'account', label: 'Particulars' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'credit', label: 'Cash In', numeric: true, render: (r) => formatINR(r.credit) },
        { key: 'debit', label: 'Cash Out', numeric: true, render: (r) => formatINR(r.debit) },
        { key: 'narration', label: 'Narration' },
      ]}
      rows={rows}
    />
  );
}
