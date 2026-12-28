import { Boxes } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import { sortByStockStatus } from '../../utils/statusSort';
import SimplePage from '../common/SimplePage';

export default function BatchManagement() {
  const { products, filterByBranch, getBranchName } = useErp();
  const rows = sortByStockStatus(filterByBranch(products));

  return (
    <SimplePage
      moduleName="Inventory Management"
      title="Batch Management"
      subtitle="Monitor product batch lots, inward cost, and expiry tracking"
      exportName="batches.csv"
      kpis={[{ label: 'Active Batches', value: rows.length, icon: Boxes }]}
      columns={[
        { key: 'batchNo', label: 'Batch Number' },
        { key: 'name', label: 'Product' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'qty', label: 'Batch Qty', numeric: true, render: (r) => `${r.qty} ${r.unit}` },
        { key: 'purchasedPrice', label: 'Unit Cost', numeric: true, render: (r) => formatINR(r.purchasedPrice) },
        { key: 'expiryDate', label: 'Expiry Date' },
      ]}
      rows={rows}
    />
  );
}
