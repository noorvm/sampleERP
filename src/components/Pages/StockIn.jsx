import { useState } from 'react';
import { ArrowDownCircle } from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import { sortByStockStatus } from '../../utils/statusSort';
import SimplePage from '../common/SimplePage';

export default function StockIn() {
  const { products, adjustProductStock, filterByBranch, getBranchName } = useErp();
  const scoped = sortByStockStatus(filterByBranch(products));
  const [selectedId, setSelectedId] = useState(products[0]?.id || '');
  const [qty, setQty] = useState(5);
  const [notice, setNotice] = useState('');

  const handleStockIn = (e) => {
    e.preventDefault();
    if (!selectedId || Number(qty) <= 0) return;
    adjustProductStock(selectedId, Number(qty));
    const item = products.find((p) => p.id === selectedId);
    setNotice(`Added +${qty} units to ${item?.name || selectedId}.`);
  };

  return (
    <SimplePage
      moduleName="Inventory Management"
      title="Stock In"
      subtitle="Record inward stock receipts into branch inventory"
      exportName="stock-in.csv"
      kpis={[{ label: 'Total Stock Units', value: scoped.reduce((s, p) => s + p.qty, 0), icon: ArrowDownCircle }]}
      topSection={
        <div className="pos-card">
          <div className="card-header">
            <div className="card-title">Quick Stock In Entry</div>
          </div>
          {notice && <div className="alert-banner" style={{ marginBottom: '12px' }}>{notice}</div>}
          <form onSubmit={handleStockIn} className="form-grid">
            <div>
              <label className="pos-label">Product</label>
              <select className="pos-select" value={selectedId} onChange={(e) => setSelectedId(e.target.value)}>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>{p.name} ({p.qty} {p.unit})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="pos-label">Quantity Received</label>
              <input type="number" min="1" className="pos-input" value={qty} onChange={(e) => setQty(e.target.value)} />
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end' }}>
              <button type="submit" className="pos-btn pos-btn-primary">+ Add Stock</button>
            </div>
          </form>
        </div>
      }
      columns={[
        { key: 'id', label: 'SKU' },
        { key: 'name', label: 'Product' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'warehouse', label: 'Warehouse' },
        { key: 'qty', label: 'Current Qty', numeric: true, render: (r) => `${r.qty} ${r.unit}` },
        { key: 'vendorName', label: 'Primary Supplier' },
      ]}
      rows={scoped}
    />
  );
}
