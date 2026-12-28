import { useNavigate } from 'react-router-dom';
import { RotateCcw } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';

export default function PurchaseReturn() {
  const navigate = useNavigate();
  const { purchases } = useErp();
  const rows = purchases
    .slice(0, 3)
    .map((p, i) => ({
      id: `PRET-2026-0${i + 1}`,
      date: p.date,
      invoiceNo: p.invoiceNo,
      vendorName: p.vendorName,
      branchId: p.branchId,
      productName: p.productName,
      returnQty: 1,
      unit: p.unit,
      returnValue: p.rate + Math.round((p.rate * p.gstPct) / 100),
      reason: i === 0 ? 'Damaged outer packaging' : 'Model mismatch against PO',
    }));

  return (
    <SimplePage
      moduleName="Purchase Management"
      title="Purchase Return"
      subtitle="Returned stock to suppliers and adjustment notes"
      exportName="purchase-returns.csv"
      headerActions={
        <button
          type="button"
          className="pos-btn pos-btn-primary pos-btn-sm"
          onClick={() => navigate('/purchase/return/new')}
        >
          <RotateCcw size={14} />
          <span>Return Product</span>
        </button>
      }
      kpis={[
        { label: 'Return Notes', value: rows.length, icon: RotateCcw },
        { label: 'Total Return Value', value: formatINR(rows.reduce((s, r) => s + r.returnValue, 0)) },
      ]}
      columns={[
        { key: 'id', label: 'Return ID' },
        { key: 'date', label: 'Date' },
        { key: 'invoiceNo', label: 'Ref Invoice' },
        { key: 'vendorName', label: 'Supplier' },
        { key: 'productName', label: 'Item' },
        { key: 'returnQty', label: 'Qty', numeric: true, render: (r) => `${r.returnQty} ${r.unit}` },
        { key: 'returnValue', label: 'Amount', numeric: true, render: (r) => formatINR(r.returnValue) },
        { key: 'reason', label: 'Reason' },
      ]}
      rows={rows}
    />
  );
}
