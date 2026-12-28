import { Smartphone } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function UpiTransactions() {
  const { branches } = useErp();
  const rows = branches.map((b, i) => ({
    id: `UPI-TXN-${4100 + i}`,
    date: '2026-12-12',
    upiId: b.upiId,
    branch: b.name,
    utr: `UTR63421908${1100 + i}`,
    amount: 18500 + i * 6400,
    status: 'Matched',
  }));

  return (
    <SimplePage
      moduleName="Banking & Payments"
      title="UPI Transactions"
      subtitle="QR & UPI merchant settlements mapped by branch VPA"
      exportName="upi-transactions.csv"
      kpis={[
        { label: 'UPI Collections', value: formatINR(rows.reduce((s, r) => s + r.amount, 0)), icon: Smartphone },
      ]}
      columns={[
        { key: 'id', label: 'Txn ID' },
        { key: 'date', label: 'Date' },
        { key: 'upiId', label: 'Branch UPI VPA' },
        { key: 'branch', label: 'Branch' },
        { key: 'utr', label: 'UTR Reference' },
        { key: 'amount', label: 'Amount', numeric: true, render: (r) => formatINR(r.amount) },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
    />
  );
}
