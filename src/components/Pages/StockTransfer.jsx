import { ArrowLeftRight } from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function StockTransfer() {
  const { products } = useErp();
  const rows = [
    { id: 'TRF-2026-01', date: '2026-12-12', product: products[0]?.name || 'Epson TM-T82III', from: 'Kozhikode Branch', to: 'Kannur Branch', qty: 3, status: 'Completed' },
    { id: 'TRF-2026-02', date: '2026-12-10', product: products[2]?.name || 'Samsung Galaxy A55 5G', from: 'Kochi Branch', to: 'Thiruvananthapuram Branch', qty: 5, status: 'Pending' },
    { id: 'TRF-2026-03', date: '2026-12-08', product: products[4]?.name || '80mm Thermal Paper Roll', from: 'Kozhikode Branch', to: 'Kochi Branch', qty: 10, status: 'Completed' },
  ];

  return (
    <SimplePage
      moduleName="Inventory Management"
      title="Stock Transfer"
      subtitle="Inter-branch stock movement requests and transit confirmation"
      exportName="stock-transfers.csv"
      kpis={[
        { label: 'Total Transfers', value: rows.length, icon: ArrowLeftRight },
        { label: 'Units Moved', value: rows.reduce((s, r) => s + r.qty, 0) },
      ]}
      columns={[
        { key: 'id', label: 'Transfer ID' },
        { key: 'date', label: 'Date' },
        { key: 'product', label: 'Product' },
        { key: 'from', label: 'From Branch' },
        { key: 'to', label: 'To Branch' },
        { key: 'qty', label: 'Qty', numeric: true },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
    />
  );
}
