import { Warehouse } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function WarehouseManagement() {
  const { branches, products } = useErp();

  const rows = branches.map((b) => {
    const items = products.filter((p) => p.branchId === b.id);
    return {
      id: b.id,
      warehouseName: `${b.city} Central Warehouse`,
      branch: b.name,
      address: b.address,
      skus: items.length,
      units: items.reduce((s, p) => s + p.qty, 0),
      valuation: items.reduce((s, p) => s + p.purchasedPrice * p.qty, 0),
      status: 'Active',
    };
  });

  return (
    <SimplePage
      moduleName="Inventory Management"
      title="Warehouse Management"
      subtitle="Manage godowns, storage hubs, and branch stock capacities"
      exportName="warehouses.csv"
      kpis={[{ label: 'Active Warehouses', value: rows.length, icon: Warehouse }]}
      columns={[
        { key: 'warehouseName', label: 'Warehouse' },
        { key: 'branch', label: 'Branch' },
        { key: 'address', label: 'Location' },
        { key: 'skus', label: 'SKUs', numeric: true },
        { key: 'units', label: 'Units', numeric: true },
        { key: 'valuation', label: 'Stock Value', numeric: true, render: (r) => formatINR(r.valuation) },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
    />
  );
}
