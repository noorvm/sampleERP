import { Banknote } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function CashAccounts() {
  const { branches } = useErp();
  const rows = branches.map((b, i) => ({
    id: b.id,
    counter: `${b.city} POS Counter Cash`,
    branchName: b.name,
    custodian: i === 1 ? 'Noor Mohammed' : 'Branch Cashier',
    balance: 28500 + i * 7500,
    status: 'Active',
  }));

  return (
    <SimplePage
      moduleName="Banking & Payments"
      title="Cash Accounts"
      subtitle="Branch petty cash boxes and POS counter cash drawers"
      exportName="cash-accounts.csv"
      kpis={[
        { label: 'Cash Drawers', value: rows.length, icon: Banknote },
        { label: 'Total Cash-in-Hand', value: formatINR(rows.reduce((s, r) => s + r.balance, 0)) },
      ]}
      columns={[
        { key: 'counter', label: 'Cash Account' },
        { key: 'branchName', label: 'Branch' },
        { key: 'custodian', label: 'Custodian' },
        { key: 'balance', label: 'Cash Balance', numeric: true, render: (r) => formatINR(r.balance) },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
    />
  );
}
