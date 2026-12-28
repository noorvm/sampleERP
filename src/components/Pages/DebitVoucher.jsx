import { FileMinus } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';

export default function DebitVoucher() {
  const { ledgerEntries, filterByBranch, getBranchName } = useErp();
  const rows = filterByBranch(ledgerEntries).filter((e) => e.debit > 0);

  return (
    <SimplePage
      moduleName="Accounts & Finance"
      title="Debit Voucher"
      subtitle="All debit-side expense and supplier settlement vouchers"
      exportName="debit-vouchers.csv"
      kpis={[
        { label: 'Debit Vouchers', value: rows.length, icon: FileMinus },
        { label: 'Total Debited', value: formatINR(rows.reduce((s, r) => s + r.debit, 0)) },
      ]}
      columns={[
        { key: 'voucherNo', label: 'Voucher #' },
        { key: 'date', label: 'Date' },
        { key: 'type', label: 'Type' },
        { key: 'account', label: 'Account' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'debit', label: 'Debit Amount', numeric: true, render: (r) => formatINR(r.debit) },
      ]}
      rows={rows}
    />
  );
}
