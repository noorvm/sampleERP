import { useState } from 'react';
import { ArrowUpCircle } from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import { sortByStockStatus } from '../../utils/statusSort';
import SimplePage from '../common/SimplePage';

export default function StockOut() {
  const { products, adjustProductStock, filterByBranch, getBranchName } = useErp();
  const scoped = sortByStockStatus(filterByBranch(products));
  const [selectedId, setSelectedId] = useState(products[0]?.id || '');
  const [qty, setQty] = useState(1);
  const [notice, setNotice] = useState('');

  const handleStockOut = (e) => {
    e.preventDefault();
    const outQty = Number(qty);
    if (!selectedId || !Number.isFinite(outQty) || outQty <= 0) return;
    const item = products.find((p) => p.id === selectedId);
    const available = Number(item?.qty ?? 0);
    if (outQty > available) {
      setNotice(`Cannot dispatch ${outQty} units — only ${available} ${item?.unit || 'Pcs'} available in stock.`);
      return;
    }
    adjustProductStock(selectedId, -outQty);
    setNotice(`Dispatched -${outQty} ${item?.unit || 'Pcs'} from ${item?.name || selectedId}.`);
  };

  return (
    <SimplePage
      moduleName="Inventory Management"
      title="Stock Out"
      subtitle="Issue or dispatch inventory outward from branch warehouses"
      exportName="stock-out.csv"
      kpis={[{ label: 'Available Units', value: scoped.reduce((s, p) => s + p.qty, 0), icon: ArrowUpCircle }]}
      topSection={
        <div className="pos-card">
          <div className="card-header">
            <div className="card-title">Quick Stock Out Dispatch</div>
          </div>
          {notice && <div className="alert-banner" style={{ marginBottom: '12px' }}>{notice}</div>}
          <form onSubmit={handleStockOut} className="form-grid">
            <div>
              <label className="pos-label">Product</label>
              <select className="pos-select" value={selectedId} onChange={(e) => setSelectedId(e.target.value)}>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>{p.name} ({p.qty} {p.unit})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="pos-label">Quantity Dispatched</label>
              <input type="number" min="1" className="pos-input" value={qty} onChange={(e) => setQty(e.target.value)} />
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end' }}>
              <button type="submit" className="pos-btn pos-btn-primary">Issue Stock</button>
            </div>
          </form>
        </div>
      }
      columns={[
        { key: 'id', label: 'SKU' },
        { key: 'name', label: 'Product' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'qty', label: 'Available', numeric: true, render: (r) => `${r.qty} ${r.unit}` },
      ]}
      rows={scoped}
    />
  );
}
