import { FileText } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';

export default function CustomerStatements() {
  const { customers, salesBills, filterByBranch, getBranchName } = useErp();
  const rows = filterByBranch(customers).map((c) => {
    const billed = salesBills
      .filter((b) => b.customerName === c.name)
      .reduce((s, b) => s + b.totalAmount, 0);
    return {
      ...c,
      billed,
      collected: Math.max(0, c.openingBalance + billed - c.outstanding),
    };
  });

  return (
    <SimplePage
      moduleName="Customer Management"
      title="Customer Statements"
      subtitle="Account statement summarizing opening balance, billing, receipts, and closing due"
      exportName="customer-statements.csv"
      kpis={[{ label: 'Customer Statements', value: rows.length, icon: FileText }]}
      columns={[
        { key: 'name', label: 'Customer' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'openingBalance', label: 'Opening', numeric: true, render: (r) => formatINR(r.openingBalance) },
        { key: 'billed', label: 'Billed', numeric: true, render: (r) => formatINR(r.billed) },
        { key: 'collected', label: 'Collected', numeric: true, render: (r) => formatINR(r.collected) },
        { key: 'outstanding', label: 'Closing Balance', numeric: true, render: (r) => formatINR(r.outstanding) },
      ]}
      rows={rows}
    />
  );
}
