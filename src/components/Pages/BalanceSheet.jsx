import { Scale } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';

export default function BalanceSheet() {
  const { products, customers, suppliers, salesBills, filterByBranch } = useErp();
  const stockValue = filterByBranch(products).reduce((s, p) => s + p.purchasedPrice * p.qty, 0);
  const receivables = filterByBranch(customers).reduce((s, c) => s + c.outstanding, 0);
  const payables = filterByBranch(suppliers).reduce((s, v) => s + Math.max(0, v.totalPurchases - v.paidAmount), 0);
  const gstLiability = filterByBranch(salesBills).reduce((s, b) => s + b.gstAmount, 0);
  const cashBank = 1985000;
  const totalAssets = stockValue + receivables + cashBank;
  const capital = Math.max(0, totalAssets - payables - gstLiability);

  const rows = [
    { id: '1', side: 'Asset', item: 'Closing Inventory Stock', amount: stockValue },
    { id: '2', side: 'Asset', item: 'Sundry Debtors (Receivables)', amount: receivables },
    { id: '3', side: 'Asset', item: 'Cash & Bank Balances', amount: cashBank },
    { id: '4', side: 'Liability', item: 'Sundry Creditors (Payables)', amount: payables },
    { id: '5', side: 'Liability', item: 'Output GST Duties Payable', amount: gstLiability },
    { id: '6', side: 'Equity', item: 'Owner Capital & Retained Earnings', amount: capital },
  ];

  return (
    <SimplePage
      moduleName="Accounts & Finance"
      title="Balance Sheet"
      subtitle="Statement of financial position: Assets vs Liabilities & Equity"
      exportName="balance-sheet.csv"
      kpis={[
        { label: 'Total Assets', value: formatINR(totalAssets), icon: Scale },
        { label: 'Total Liabilities', value: formatINR(payables + gstLiability) },
        { label: 'Net Capital', value: formatINR(capital) },
      ]}
      columns={[
        { key: 'side', label: 'Classification' },
        { key: 'item', label: 'Balance Sheet Line Item' },
        { key: 'amount', label: 'Amount (₹)', numeric: true, render: (r) => formatINR(r.amount) },
      ]}
      rows={rows}
      filterField="side"
      filterLabel="All Classifications"
      filterOptions={['Asset', 'Liability', 'Equity']}
    />
  );
}
