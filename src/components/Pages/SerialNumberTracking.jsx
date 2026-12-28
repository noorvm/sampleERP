import { Cpu } from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import { sortByStockStatus } from '../../utils/statusSort';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function SerialNumberTracking() {
  const { products, filterByBranch, getBranchName } = useErp();
  const rows = sortByStockStatus(
    filterByBranch(products).map((p) => ({
      ...p,
      warrantyStatus: p.qty > 0 ? 'In Stock' : 'Out of Stock',
    }))
  );

  return (
    <SimplePage
      moduleName="Inventory Management"
      title="Serial Number Tracking"
      subtitle="Track hardware serial numbers, models, and warehouse locations"
      exportName="serial-numbers.csv"
      kpis={[{ label: 'Tracked Items', value: rows.length, icon: Cpu }]}
      columns={[
        { key: 'serialNo', label: 'Serial / Lot No' },
        { key: 'modelNo', label: 'Model' },
        { key: 'name', label: 'Product' },
        { key: 'brand', label: 'Brand' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'warehouse', label: 'Warehouse' },
        { key: 'warrantyStatus', label: 'Status', render: (r) => <StatusBadge status={r.warrantyStatus} /> },
      ]}
      rows={rows}
    />
  );
}
