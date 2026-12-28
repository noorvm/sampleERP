import { Landmark } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';

export default function BankBook() {
  const { ledgerEntries, filterByBranch, getBranchName } = useErp();
  const rows = filterByBranch(ledgerEntries).filter((e) => e.mode !== 'Cash' && e.mode !== 'Journal');

  return (
    <SimplePage
      moduleName="Accounts & Finance"
      title="Bank Book"
      subtitle="Bank transfers, UPI, NEFT/RTGS, and card settlement ledger"
      exportName="bank-book.csv"
      kpis={[
        { label: 'Bank Transactions', value: rows.length, icon: Landmark },
        { label: 'Bank Credits', value: formatINR(rows.reduce((s, r) => s + r.credit, 0)) },
        { label: 'Bank Debits', value: formatINR(rows.reduce((s, r) => s + r.debit, 0)) },
      ]}
      columns={[
        { key: 'date', label: 'Date' },
        { key: 'voucherNo', label: 'Ref / Voucher' },
        { key: 'mode', label: 'Mode' },
        { key: 'account', label: 'Account / Party' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'credit', label: 'Deposit (Cr)', numeric: true, render: (r) => formatINR(r.credit) },
        { key: 'debit', label: 'Withdrawal (Dr)', numeric: true, render: (r) => formatINR(r.debit) },
      ]}
      rows={rows}
    />
  );
}
