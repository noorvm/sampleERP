import { ClipboardCheck } from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function PhysicalStockVerification() {
  const { products, filterByBranch, getBranchName } = useErp();
  const rows = filterByBranch(products).map((p) => ({
    ...p,
    systemQty: p.qty,
    physicalQty: p.qty,
    variance: 0,
    auditStatus: 'Matched',
  }));

  return (
    <SimplePage
      moduleName="Inventory Management"
      title="Physical Stock Verification"
      subtitle="Compare physical warehouse counts against ERP book inventory"
      exportName="physical-stock-verification.csv"
      kpis={[
        { label: 'Audited SKUs', value: rows.length, icon: ClipboardCheck },
        { label: 'Matched Items', value: rows.filter((r) => r.variance === 0).length },
      ]}
      columns={[
        { key: 'id', label: 'SKU' },
        { key: 'name', label: 'Product' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'systemQty', label: 'Book Qty', numeric: true },
        { key: 'physicalQty', label: 'Physical Qty', numeric: true },
        { key: 'variance', label: 'Variance', numeric: true },
        { key: 'auditStatus', label: 'Audit Status', render: (r) => <StatusBadge status={r.auditStatus} /> },
      ]}
      rows={rows}
    />
  );
}
