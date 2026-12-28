import { ArrowDownToLine } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function CashDeposit() {
  const { branches } = useErp();
  const rows = branches.slice(0, 3).map((b, i) => ({
    id: `DEP-2026-0${i + 1}`,
    date: '2026-12-11',
    branch: b.name,
    bank: b.bankName,
    slipNo: `SLIP-${8810 + i}`,
    amount: 45000 + i * 15000,
    status: 'Completed',
  }));

  return (
    <SimplePage
      moduleName="Banking & Payments"
      title="Cash Deposit"
      subtitle="Counter cash deposited into branch bank accounts"
      exportName="cash-deposits.csv"
      kpis={[{ label: 'Total Deposited', value: formatINR(rows.reduce((s, r) => s + r.amount, 0)), icon: ArrowDownToLine }]}
      columns={[
        { key: 'id', label: 'Deposit ID' },
        { key: 'date', label: 'Date' },
        { key: 'branch', label: 'Branch' },
        { key: 'bank', label: 'Deposited Bank' },
        { key: 'slipNo', label: 'Slip #' },
        { key: 'amount', label: 'Amount', numeric: true, render: (r) => formatINR(r.amount) },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
    />
  );
}
