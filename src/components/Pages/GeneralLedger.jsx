import { Book } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';

export default function GeneralLedger() {
  const { ledgerEntries, filterByBranch, getBranchName } = useErp();
  const rows = filterByBranch(ledgerEntries);

  return (
    <SimplePage
      moduleName="Accounts & Finance"
      title="General Ledger"
      subtitle="Detailed account-level debit and credit postings with narrations"
      exportName="general-ledger.csv"
      kpis={[
        { label: 'Ledger Postings', value: rows.length, icon: Book },
        { label: 'Total Debits', value: formatINR(rows.reduce((s, r) => s + r.debit, 0)) },
        { label: 'Total Credits', value: formatINR(rows.reduce((s, r) => s + r.credit, 0)) },
      ]}
      columns={[
        { key: 'id', label: 'Posting ID' },
        { key: 'date', label: 'Date' },
        { key: 'account', label: 'Ledger Account' },
        { key: 'type', label: 'Type' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'debit', label: 'Debit', numeric: true, render: (r) => formatINR(r.debit) },
        { key: 'credit', label: 'Credit', numeric: true, render: (r) => formatINR(r.credit) },
        { key: 'narration', label: 'Narration' },
      ]}
      rows={rows}
    />
  );
}
