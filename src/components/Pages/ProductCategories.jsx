import { Tags } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';

export default function ProductCategories() {
  const { products, filterByBranch } = useErp();
  const scoped = filterByBranch(products);

  const grouped = Object.values(
    scoped.reduce((acc, p) => {
      if (!acc[p.category]) {
        acc[p.category] = { id: p.category, category: p.category, skuCount: 0, totalUnits: 0, stockValue: 0 };
      }
      acc[p.category].skuCount += 1;
      acc[p.category].totalUnits += p.qty;
      acc[p.category].stockValue += p.purchasedPrice * p.qty;
      return acc;
    }, {})
  );

  return (
    <SimplePage
      moduleName="Inventory Management"
      title="Product Categories"
      subtitle="Inventory grouping by product category and valuation"
      exportName="product-categories.csv"

      columns={[
        { key: 'category', label: 'Category Name' },
        { key: 'skuCount', label: 'Products / SKUs', numeric: true },
        { key: 'totalUnits', label: 'Units in Stock', numeric: true },
        { key: 'stockValue', label: 'Stock Value', numeric: true, render: (r) => formatINR(r.stockValue) },
      ]}
      rows={grouped}
    />
  );
}
