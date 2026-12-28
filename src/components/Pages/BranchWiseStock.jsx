import { Building2 } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';

export default function BranchWiseStock() {
  const { branches, products } = useErp();

  const rows = branches.map((b) => {
    const items = products.filter((p) => p.branchId === b.id);
    return {
      id: b.id,
      branchCode: b.branchCode,
      name: b.name,
      city: b.city,
      skus: items.length,
      units: items.reduce((s, p) => s + p.qty, 0),
      lowStock: items.filter((p) => p.qty <= p.lowStockThreshold).length,
      value: items.reduce((s, p) => s + p.purchasedPrice * p.qty, 0),
    };
  });

  return (
    <SimplePage
      moduleName="Inventory Management"
      title="Branch-wise Stock"
      subtitle="Inventory holdings and valuation across all SkyeByte branches"
      exportName="branch-wise-stock.csv"
      kpis={[
        { label: 'Branches Tracked', value: rows.length, icon: Building2 },
        { label: 'Combined Stock Value', value: formatINR(rows.reduce((s, r) => s + r.value, 0)) },
      ]}
      columns={[
        { key: 'branchCode', label: 'Code' },
        { key: 'name', label: 'Branch Name' },
        { key: 'city', label: 'City' },
        { key: 'skus', label: 'Active SKUs', numeric: true },
        { key: 'units', label: 'Total Units', numeric: true },
        { key: 'lowStock', label: 'Low Stock SKUs', numeric: true },
        { key: 'value', label: 'Stock Value', numeric: true, render: (r) => formatINR(r.value) },
      ]}
      rows={rows}
    />
  );
}
