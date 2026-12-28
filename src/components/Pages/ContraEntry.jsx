import { ArrowLeftRight } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';

export default function ContraEntry() {
  const { ledgerEntries, filterByBranch, getBranchName } = useErp();
  const rows = filterByBranch(ledgerEntries).filter((e) => e.type === 'Contra');

  return (
    <SimplePage
      moduleName="Accounts & Finance"
      title="Contra Entry"
      subtitle="Internal cash-to-bank deposits, withdrawals, and inter-bank transfers"
      exportName="contra-entries.csv"
      kpis={[
        { label: 'Contra Vouchers', value: rows.length, icon: ArrowLeftRight },
        { label: 'Total Moved', value: formatINR(rows.reduce((s, r) => s + r.debit, 0)) },
      ]}
      columns={[
        { key: 'voucherNo', label: 'Contra #' },
        { key: 'date', label: 'Date' },
        { key: 'account', label: 'Transfer Path' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'debit', label: 'Amount', numeric: true, render: (r) => formatINR(r.debit) },
        { key: 'narration', label: 'Narration' },
      ]}
      rows={rows}
    />
  );
}
