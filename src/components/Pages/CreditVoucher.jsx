import { FilePlus2 } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';

export default function CreditVoucher() {
  const { ledgerEntries, filterByBranch, getBranchName } = useErp();
  const rows = filterByBranch(ledgerEntries).filter((e) => e.credit > 0);

  return (
    <SimplePage
      moduleName="Accounts & Finance"
      title="Credit Voucher"
      subtitle="All credit-side collection and income vouchers"
      exportName="credit-vouchers.csv"
      kpis={[
        { label: 'Credit Vouchers', value: rows.length, icon: FilePlus2 },
        { label: 'Total Credited', value: formatINR(rows.reduce((s, r) => s + r.credit, 0)) },
      ]}
      columns={[
        { key: 'voucherNo', label: 'Voucher #' },
        { key: 'date', label: 'Date' },
        { key: 'type', label: 'Type' },
        { key: 'account', label: 'Account' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'credit', label: 'Credit Amount', numeric: true, render: (r) => formatINR(r.credit) },
      ]}
      rows={rows}
    />
  );
}
