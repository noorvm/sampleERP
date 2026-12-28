import { CalendarDays } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';

export default function DayBook() {
  const { ledgerEntries, filterByBranch, getBranchName } = useErp();
  const rows = filterByBranch(ledgerEntries);

  return (
    <SimplePage
      moduleName="Accounts & Finance"
      title="Day Book"
      subtitle="Chronological register of all daily vouchers and accounting entries"
      exportName="day-book.csv"
      kpis={[
        { label: 'Total Vouchers', value: rows.length, icon: CalendarDays },
        { label: 'Total Debit', value: formatINR(rows.reduce((s, r) => s + r.debit, 0)) },
        { label: 'Total Credit', value: formatINR(rows.reduce((s, r) => s + r.credit, 0)) },
      ]}
      columns={[
        { key: 'date', label: 'Date' },
        { key: 'voucherNo', label: 'Voucher #' },
        { key: 'type', label: 'Voucher Type' },
        { key: 'account', label: 'Account' },
        { key: 'mode', label: 'Mode' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'debit', label: 'Debit', numeric: true, render: (r) => formatINR(r.debit) },
        { key: 'credit', label: 'Credit', numeric: true, render: (r) => formatINR(r.credit) },
      ]}
      rows={rows}
      filterField="type"
      filterLabel="All Voucher Types"
      filterOptions={['Payment', 'Receipt', 'Contra', 'Journal']}
    />
  );
}
