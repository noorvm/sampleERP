import { Activity } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';

export default function CashFlowStatement() {
  const { ledgerEntries, filterByBranch } = useErp();
  const entries = filterByBranch(ledgerEntries);
  const inflows = entries.reduce((s, e) => s + e.credit, 0);
  const outflows = entries.reduce((s, e) => s + e.debit, 0);

  const rows = [
    { id: '1', category: 'Operating Activities', description: 'Receipts from Customers & POS Sales', inflow: inflows, outflow: 0 },
    { id: '2', category: 'Operating Activities', description: 'Vendor Settlements & Payroll Disbursements', inflow: 0, outflow: outflows },
    { id: '3', category: 'Financing Activities', description: 'Internal Counter Cash Replenishment', inflow: 25000, outflow: 25000 },
  ];

  return (
    <SimplePage
      moduleName="Accounts & Finance"
      title="Cash Flow Statement"
      subtitle="Operating and financing cash inflows vs outflows"
      exportName="cash-flow-statement.csv"
      kpis={[
        { label: 'Total Inflows', value: formatINR(inflows), icon: Activity },
        { label: 'Total Outflows', value: formatINR(outflows) },
        { label: 'Net Cash Movement', value: formatINR(inflows - outflows) },
      ]}
      columns={[
        { key: 'category', label: 'Activity Type' },
        { key: 'description', label: 'Cash Flow Item' },
        { key: 'inflow', label: 'Inflow (+)', numeric: true, render: (r) => formatINR(r.inflow) },
        { key: 'outflow', label: 'Outflow (-)', numeric: true, render: (r) => formatINR(r.outflow) },
      ]}
      rows={rows}
    />
  );
}
