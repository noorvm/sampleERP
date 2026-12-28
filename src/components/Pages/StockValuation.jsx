import { Calculator } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import { sortByStockStatus } from '../../utils/statusSort';
import SimplePage from '../common/SimplePage';

export default function StockValuation() {
  const { products, filterByBranch, getBranchName } = useErp();
  const rows = sortByStockStatus(
    filterByBranch(products).map((p) => ({
      ...p,
      costValue: p.purchasedPrice * p.qty,
      retailValue: p.sellPrice * p.qty,
      potentialMargin: (p.sellPrice - p.purchasedPrice) * p.qty,
    }))
  );

  return (
    <SimplePage
      moduleName="Inventory Management"
      title="Stock Valuation"
      subtitle="FIFO/weighted inventory cost valuation vs expected retail realization"
      exportName="stock-valuation.csv"
      kpis={[
        { label: 'Cost Valuation', value: formatINR(rows.reduce((s, r) => s + r.costValue, 0)), icon: Calculator },
        { label: 'Retail Valuation', value: formatINR(rows.reduce((s, r) => s + r.retailValue, 0)) },
        { label: 'Potential Margin', value: formatINR(rows.reduce((s, r) => s + r.potentialMargin, 0)) },
      ]}
      columns={[
        { key: 'id', label: 'SKU' },
        { key: 'name', label: 'Product' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'qty', label: 'Qty', numeric: true },
        { key: 'costValue', label: 'Cost Value', numeric: true, render: (r) => formatINR(r.costValue) },
        { key: 'retailValue', label: 'Retail Value', numeric: true, render: (r) => formatINR(r.retailValue) },
        { key: 'potentialMargin', label: 'Est. Margin', numeric: true, render: (r) => formatINR(r.potentialMargin) },
      ]}
      rows={rows}
    />
  );
}
