import { Award } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';

export default function BrandManagement() {
  const { products, filterByBranch } = useErp();
  const scoped = filterByBranch(products);

  const brands = Object.values(
    scoped.reduce((acc, p) => {
      if (!acc[p.brand]) {
        acc[p.brand] = { id: p.brand, brand: p.brand, skuCount: 0, units: 0, value: 0 };
      }
      acc[p.brand].skuCount += 1;
      acc[p.brand].units += p.qty;
      acc[p.brand].value += p.purchasedPrice * p.qty;
      return acc;
    }, {})
  );

  return (
    <SimplePage
      moduleName="Inventory Management"
      title="Brand Management"
      subtitle="Brand-wise product portfolio and stock holdings"
      exportName="brands.csv"
      kpis={[
        { label: 'Total Brands', value: brands.length, icon: Award },
        { label: 'Total Inventory Value', value: formatINR(brands.reduce((s, b) => s + b.value, 0)) },
      ]}
      columns={[
        { key: 'brand', label: 'Brand Name' },
        { key: 'skuCount', label: 'Products', numeric: true },
        { key: 'units', label: 'Stock Units', numeric: true },
        { key: 'value', label: 'Stock Valuation', numeric: true, render: (r) => formatINR(r.value) },
      ]}
      rows={brands}
    />
  );
}
