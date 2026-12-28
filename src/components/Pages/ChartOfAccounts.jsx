import { ListTree } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';

export default function ChartOfAccounts() {
  const { salesBills, purchases, expenses, customers, suppliers } = useErp();
  const rows = [
    { id: '1001', code: '1001', name: 'Cash-in-Hand', group: 'Current Assets', nature: 'Asset', balance: 145000 },
    { id: '1002', code: '1002', name: 'HDFC / SBI / Federal Bank Accounts', group: 'Bank Accounts', nature: 'Asset', balance: 1840000 },
    { id: '1100', code: '1100', name: 'Accounts Receivable (Sundry Debtors)', group: 'Current Assets', nature: 'Asset', balance: customers.reduce((s, c) => s + c.outstanding, 0) },
    { id: '2100', code: '2100', name: 'Accounts Payable (Sundry Creditors)', group: 'Current Liabilities', nature: 'Liability', balance: suppliers.reduce((s, v) => s + Math.max(0, v.totalPurchases - v.paidAmount), 0) },
    { id: '2200', code: '2200', name: 'Output GST Payable', group: 'Duties & Taxes', nature: 'Liability', balance: salesBills.reduce((s, b) => s + b.gstAmount, 0) },
    { id: '4001', code: '4001', name: 'Sales Revenue A/c', group: 'Direct Income', nature: 'Income', balance: salesBills.reduce((s, b) => s + b.subtotal, 0) },
    { id: '5001', code: '5001', name: 'Purchase A/c', group: 'Direct Expenses', nature: 'Expense', balance: purchases.reduce((s, p) => s + p.taxableAmount, 0) },
    { id: '5100', code: '5100', name: 'Indirect Operating & Salary Expenses', group: 'Indirect Expenses', nature: 'Expense', balance: expenses.reduce((s, e) => s + e.amount, 0) },
  ];

  return (
    <SimplePage
      moduleName="Accounts & Finance"
      title="Chart of Accounts"
      subtitle="Master hierarchy of asset, liability, income, and expense ledgers"
      exportName="chart-of-accounts.csv"
      kpis={[{ label: 'Ledger Accounts', value: rows.length, icon: ListTree }]}
      columns={[
        { key: 'code', label: 'A/C Code' },
        { key: 'name', label: 'Account Name' },
        { key: 'group', label: 'Group' },
        { key: 'nature', label: 'Nature' },
        { key: 'balance', label: 'Current Balance', numeric: true, render: (r) => formatINR(r.balance) },
      ]}
      rows={rows}
      filterField="nature"
      filterLabel="All Natures"
      filterOptions={['Asset', 'Liability', 'Income', 'Expense']}
    />
  );
}
