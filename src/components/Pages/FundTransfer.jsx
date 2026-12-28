import { Repeat } from 'lucide-react';
import { formatINR } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function FundTransfer() {
  const rows = [
    { id: 'FT-101', date: '2026-12-10', from: 'HDFC Bank (Kochi)', to: 'Federal Bank (Kozhikode)', mode: 'NEFT', amount: 150000, status: 'Completed' },
    { id: 'FT-102', date: '2026-12-06', from: 'ICICI Bank (TVM)', to: 'SBI (Kannur)', mode: 'RTGS', amount: 85000, status: 'Completed' },
  ];

  return (
    <SimplePage
      moduleName="Banking & Payments"
      title="Fund Transfer"
      subtitle="Inter-branch bank fund transfers and treasury sweeps"
      exportName="fund-transfers.csv"
      kpis={[{ label: 'Total Transferred', value: formatINR(rows.reduce((s, r) => s + r.amount, 0)), icon: Repeat }]}
      columns={[
        { key: 'id', label: 'Transfer #' },
        { key: 'date', label: 'Date' },
        { key: 'from', label: 'Source Account' },
        { key: 'to', label: 'Destination Account' },
        { key: 'mode', label: 'Mode' },
        { key: 'amount', label: 'Amount', numeric: true, render: (r) => formatINR(r.amount) },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
    />
  );
}
