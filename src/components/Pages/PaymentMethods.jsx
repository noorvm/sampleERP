import { CreditCard } from 'lucide-react';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function PaymentMethods() {
  const rows = [
    { id: 'PM-1', method: 'Cash', ledger: 'Cash-in-Hand', posEnabled: 'Yes', status: 'Active' },
    { id: 'PM-2', method: 'UPI / QR', ledger: 'Bank Settlement A/c', posEnabled: 'Yes', status: 'Active' },
    { id: 'PM-3', method: 'Debit / Credit Card', ledger: 'Razorpay / PineLabs POS', posEnabled: 'Yes', status: 'Active' },
    { id: 'PM-4', method: 'Bank Transfer (NEFT / RTGS)', ledger: 'Corporate Current A/c', posEnabled: 'Yes', status: 'Active' },
    { id: 'PM-5', method: 'Credit Billing', ledger: 'Sundry Debtors', posEnabled: 'B2B / B2G', status: 'Active' },
  ];

  return (
    <SimplePage
      moduleName="Settings & Configuration"
      title="Payment Methods"
      subtitle="Accepted POS and invoice settlement modes and ledger mappings"
      kpis={[{ label: 'Payment Modes', value: rows.length, icon: CreditCard }]}
      columns={[
        { key: 'method', label: 'Payment Method' },
        { key: 'ledger', label: 'Mapped Ledger' },
        { key: 'posEnabled', label: 'POS Scope' },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
    />
  );
}
