import { CheckCircle2 } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';

const TOTAL_CASH_BANK_BALANCE = 1985000;

export default function BalanceReport() {
  const {
    salesBills,
    purchases,
    expenses,
    customers,
    suppliers,
  } = useErp();

  const cashBankBalance = TOTAL_CASH_BANK_BALANCE;

  const rows = [
    { id: '1', account: 'Cash & Bank Balances', debit: cashBankBalance, credit: 0 },
    {
      id: '2',
      account: 'Sundry Debtors',
      debit: customers.reduce((s, c) => s + (Number(c.outstanding) || 0), 0),
      credit: 0,
    },
    {
      id: '3',
      account: 'Purchases A/c',
      debit: purchases.reduce((s, p) => s + (Number(p.taxableAmount) || 0), 0),
      credit: 0,
    },
    {
      id: '4',
      account: 'Operating & Payroll Expenses',
      debit: expenses.reduce((s, e) => s + (Number(e.amount) || 0), 0),
      credit: 0,
    },
    {
      id: '5',
      account: 'Sales A/c',
      debit: 0,
      credit: salesBills.reduce((s, b) => s + (Number(b.subtotal) || 0), 0),
    },
    {
      id: '6',
      account: 'Sundry Creditors',
      debit: 0,
      credit: suppliers.reduce(
        (s, v) =>
          s + Math.max(0, (Number(v.totalPurchases) || 0) - (Number(v.paidAmount) || 0)),
        0
      ),
    },
    {
      id: '7',
      account: 'Output GST Payable',
      debit: 0,
      credit: salesBills.reduce((s, b) => s + (Number(b.gstAmount) || 0), 0),
    },
  ];

  const totalDr = rows.reduce((s, r) => s + r.debit, 0);
  const totalCr = rows.reduce((s, r) => s + r.credit, 0);

  return (
    <SimplePage
      moduleName="Reports & Analytics"
      title="Balance Report"
      cardTitle="Trial Balance Records"
      subtitle="Summary of ledger debit and credit closing balances"
      exportName="balance-report.csv"
      searchKeys={['account']}
      kpis={[
        { label: 'Total Debits', value: formatINR(totalDr), icon: CheckCircle2 },
        { label: 'Total Credits', value: formatINR(totalCr) },
      ]}
      columns={[
        { key: 'account', label: 'Ledger Account' },
        {
          key: 'debit',
          label: 'Debit Balance',
          numeric: true,
          render: (r) => (r.debit ? formatINR(r.debit) : '-'),
        },
        {
          key: 'credit',
          label: 'Credit Balance',
          numeric: true,
          render: (r) => (r.credit ? formatINR(r.credit) : '-'),
        },
      ]}
      rows={rows}
      renderFooter={(filteredRows) => {
        const footerDr = filteredRows.reduce((s, r) => s + (Number(r.debit) || 0), 0);
        const footerCr = filteredRows.reduce((s, r) => s + (Number(r.credit) || 0), 0);
        const cellStyle = {
          fontWeight: 700,
          background: '#f8fafc',
          borderTop: '2px solid #cbd5e1',
          borderBottom: 'none',
          color: '#0f172a',
          padding: '12px',
        };
        return (
          <tr>
            <td style={cellStyle}>Total</td>
            <td className="tabular-nums" style={cellStyle}>
              {formatINR(footerDr)}
            </td>
            <td className="tabular-nums" style={cellStyle}>
              {formatINR(footerCr)}
            </td>
          </tr>
        );
      }}
    />
  );
}
