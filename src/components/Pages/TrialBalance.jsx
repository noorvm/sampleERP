import { CheckCircle2 } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';

export default function TrialBalance() {
  const { salesBills, purchases, expenses, customers, suppliers } = useErp();

  const rows = [
    { id: '1', account: 'Cash & Bank Balances', debit: 1985000, credit: 0 },
    { id: '2', account: 'Sundry Debtors', debit: customers.reduce((s, c) => s + c.outstanding, 0), credit: 0 },
    { id: '3', account: 'Purchases A/c', debit: purchases.reduce((s, p) => s + p.taxableAmount, 0), credit: 0 },
    { id: '4', account: 'Operating & Payroll Expenses', debit: expenses.reduce((s, e) => s + e.amount, 0), credit: 0 },
    { id: '5', account: 'Sales A/c', debit: 0, credit: salesBills.reduce((s, b) => s + b.subtotal, 0) },
    { id: '6', account: 'Sundry Creditors', debit: 0, credit: suppliers.reduce((s, v) => s + Math.max(0, v.totalPurchases - v.paidAmount), 0) },
    { id: '7', account: 'Output GST Payable', debit: 0, credit: salesBills.reduce((s, b) => s + b.gstAmount, 0) },
  ];

  const totalDr = rows.reduce((s, r) => s + r.debit, 0);
  const totalCr = rows.reduce((s, r) => s + r.credit, 0);

  return (
    <SimplePage
      moduleName="Accounts & Finance"
      title="Trial Balance"
      subtitle="Summary of ledger debit and credit closing balances"
      exportName="trial-balance.csv"
      kpis={[
        { label: 'Total Debits', value: formatINR(totalDr), icon: CheckCircle2 },
        { label: 'Total Credits', value: formatINR(totalCr) },
      ]}
      columns={[
        { key: 'account', label: 'Ledger Account' },
        { key: 'debit', label: 'Debit Balance', numeric: true, render: (r) => (r.debit ? formatINR(r.debit) : '-') },
        { key: 'credit', label: 'Credit Balance', numeric: true, render: (r) => (r.credit ? formatINR(r.credit) : '-') },
      ]}
      rows={rows}
    />
  );
}
