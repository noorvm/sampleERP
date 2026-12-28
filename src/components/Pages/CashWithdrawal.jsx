import { ArrowUpFromLine } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function CashWithdrawal() {
  const { branches } = useErp();
  const rows = branches.slice(0, 2).map((b, i) => ({
    id: `WDR-2026-0${i + 1}`,
    date: '2026-12-08',
    branch: b.name,
    bank: b.bankName,
    purpose: i === 0 ? 'POS Counter Petty Cash' : 'Local Transport Imprest',
    amount: 25000 - i * 10000,
    status: 'Completed',
  }));

  return (
    <SimplePage
      moduleName="Banking & Payments"
      title="Cash Withdrawal"
      subtitle="Bank withdrawals for branch petty cash and counter floats"
      exportName="cash-withdrawals.csv"
      kpis={[{ label: 'Total Withdrawn', value: formatINR(rows.reduce((s, r) => s + r.amount, 0)), icon: ArrowUpFromLine }]}
      columns={[
        { key: 'id', label: 'Withdrawal #' },
        { key: 'date', label: 'Date' },
        { key: 'branch', label: 'Branch' },
        { key: 'bank', label: 'Source Bank' },
        { key: 'purpose', label: 'Purpose' },
        { key: 'amount', label: 'Amount', numeric: true, render: (r) => formatINR(r.amount) },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
    />
  );
}
