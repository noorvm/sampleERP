import { CreditCard } from 'lucide-react';
import { formatINR } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function PaymentGateway() {
  const rows = [
    { id: 'PG-9901', date: '2026-12-12', gateway: 'Razorpay POS / Online', invoice: 'INV-2026-2488', method: 'Card', fee: 2412, settled: 131588.8, status: 'Completed' },
    { id: 'PG-9902', date: '2026-12-10', gateway: 'PineLabs UPI QR', invoice: 'INV-2026-2483', method: 'UPI', fee: 0, settled: 20000, status: 'Completed' },
  ];

  return (
    <SimplePage
      moduleName="Banking & Payments"
      title="Payment Gateway"
      subtitle="POS card swipe and online payment gateway settlements & MDR fees"
      exportName="payment-gateway.csv"
      kpis={[
        { label: 'Net Settled', value: formatINR(rows.reduce((s, r) => s + r.settled, 0)), icon: CreditCard },
        { label: 'MDR Charges', value: formatINR(rows.reduce((s, r) => s + r.fee, 0)) },
      ]}
      columns={[
        { key: 'id', label: 'Settlement #' },
        { key: 'date', label: 'Date' },
        { key: 'gateway', label: 'Gateway' },
        { key: 'invoice', label: 'Invoice #' },
        { key: 'method', label: 'Mode' },
        { key: 'fee', label: 'MDR Fee', numeric: true, render: (r) => formatINR(r.fee) },
        { key: 'settled', label: 'Net Settled', numeric: true, render: (r) => formatINR(r.settled) },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
    />
  );
}
