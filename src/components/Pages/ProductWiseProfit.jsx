import { TrendingUp } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';

export default function ProductWiseProfit() {
  const { products, filterByBranch } = useErp();
  const rows = filterByBranch(products).map((p) => {
    const unitMargin = p.sellPrice - p.purchasedPrice;
    const marginPct = p.sellPrice > 0 ? ((unitMargin / p.sellPrice) * 100).toFixed(1) : '0.0';
    return {
      ...p,
      unitMargin,
      marginPct: `${marginPct}%`,
      projectedProfit: unitMargin * p.qty,
    };
  });

  return (
    <SimplePage
      moduleName="Reports & Analytics"
      title="Product-wise Profit"
      subtitle="Unit cost vs selling price margin analysis across SKUs"
      exportName="product-wise-profit.csv"
      kpis={[
        { label: 'Analyzed SKUs', value: rows.length, icon: TrendingUp },
        { label: 'Projected Stock Profit', value: formatINR(rows.reduce((s, r) => s + r.projectedProfit, 0)) },
      ]}
      columns={[
        { key: 'name', label: 'Product' },
        { key: 'category', label: 'Category' },
        { key: 'purchasedPrice', label: 'Cost', numeric: true, render: (r) => formatINR(r.purchasedPrice) },
        { key: 'sellPrice', label: 'Sell Price', numeric: true, render: (r) => formatINR(r.sellPrice) },
        { key: 'unitMargin', label: 'Unit Margin', numeric: true, render: (r) => formatINR(r.unitMargin) },
        { key: 'marginPct', label: 'Margin %' },
        { key: 'qty', label: 'NO.OF STOCK', numeric:true, render: (r)=> `${r.qty ?? 0}`, exportValue: (r) => r.qty ?? 0,},
        { key: 'projectedProfit', label: 'Stock Profit', numeric: true, render: (r) => formatINR(r.projectedProfit) },
      ]}
      rows={rows}
    />
  );
}
