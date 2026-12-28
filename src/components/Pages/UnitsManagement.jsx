import { Scale } from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function UnitsManagement() {
  const { products } = useErp();
  const unitRows = [
    { id: 'U-1', code: 'Pcs', name: 'Pieces', precision: 0, usedIn: products.filter((p) => p.unit === 'Pcs').length, status: 'Active' },
    { id: 'U-2', code: 'Box', name: 'Carton Box', precision: 0, usedIn: products.filter((p) => p.unit === 'Box').length, status: 'Active' },
    { id: 'U-3', code: 'Ltr', name: 'Litres', precision: 2, usedIn: products.filter((p) => p.unit === 'Ltr').length, status: 'Active' },
    { id: 'U-4', code: 'Set', name: 'Complete Set', precision: 0, usedIn: products.filter((p) => p.unit === 'Set').length, status: 'Active' },
    { id: 'U-5', code: 'Kg', name: 'Kilograms', precision: 3, usedIn: 0, status: 'Active' },
  ];

  return (
    <SimplePage
      moduleName="Inventory Management"
      title="Units Management"
      subtitle="Measurement units (UOM) used across billing, stock, and purchase orders"
      exportName="units.csv"
      kpis={[{ label: 'Configured Units', value: unitRows.length, icon: Scale }]}
      columns={[
        { key: 'code', label: 'Short Code' },
        { key: 'name', label: 'Unit Name' },
        { key: 'precision', label: 'Decimal Precision', numeric: true },
        { key: 'usedIn', label: 'Linked SKUs', numeric: true },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={unitRows}
    />
  );
}
