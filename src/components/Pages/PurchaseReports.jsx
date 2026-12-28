import React, { useMemo, useState } from 'react';
import { ShoppingCart, Eye, X, FileText } from 'lucide-react';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';
import { useErp, formatINR } from '../../context/ErpContext';

export default function PurchaseReports() {
  const { purchases, branches } = useErp();
  const [viewingBill, setViewingBill] = useState(null);
  const storeName = branches?.[0]?.name || 'Main Store';

const STATUS_ORDER = {
  Pending: 0,
  Approved: 1,
  Rejected: 2,
};

const rows = useMemo(() => {
  return purchases
    .map((p) => {
      const taxableAmount = Number(p.taxableAmount || 0);
      const taxAmount = Number(p.taxAmount || 0);
      const totalAmount = Number(p.totalAmount || taxableAmount + taxAmount);
      const paidAmount = Number(p.paidAmount || 0);

      return {
        ...p,
        billNo: p.invoiceNo || p.id,
        taxableAmount,
        taxAmount,
        totalAmount,
        paidAmount,
        balanceAmount: Math.max(0, totalAmount - paidAmount),
      };
    })
    .sort((a, b) => {
      const statusDiff =
        (STATUS_ORDER[a.status] ?? 99) - (STATUS_ORDER[b.status] ?? 99);
      if (statusDiff !== 0) return statusDiff;
      return String(b.date || '').localeCompare(String(a.date || ''));
    });
}, [purchases]);

  const totals = useMemo(
    () =>
      rows.reduce(
        (acc, r) => ({
          purchaseTotal: acc.purchaseTotal + r.totalAmount,
          itcTotal: acc.itcTotal + r.taxAmount,
        }),
        { purchaseTotal: 0, itcTotal: 0 }
      ),
    [rows]
  );

  const scopeLabel = storeName.toUpperCase();

  const kpis = [
    {
      label: 'PURCHASE TOTAL',
      value: formatINR(totals.purchaseTotal),
      icon: ShoppingCart,
    },
    {
      label: 'INPUT TAX CREDIT',
      value: formatINR(totals.itcTotal),
    },
  ];

  const columns = [
    { key: 'billNo', label: 'BILL #' },
    { key: 'date', label: 'DATE' },
    { key: 'vendorName', label: 'SUPPLIER' },
    { key: 'productName', label: 'PRODUCT' },
    {
      key: 'totalAmount',
      label: 'TOTAL',
      numeric: true,
      render: (r) => formatINR(r.totalAmount),
      exportValue: (r) => r.totalAmount,
    },
    {
      key: 'status',
      label: 'STATUS',
      render: (r) => <StatusBadge status={r.status} />,
      exportValue: (r) => r.status,
    },
    {
      key: 'action',
      label: 'ACTION',
      render: (r) => (
        <button
          type="button"
          className="pr-view-btn"
          onClick={() => setViewingBill(r)}
        >
          <Eye size={13} />
          <span>View</span>
        </button>
      ),
      exportValue: () => '',
    },
  ];

  return (
    <>
      <SimplePage
        moduleName={`REPORTS & ANALYTICS • ${scopeLabel}`}
        title="Purchase Reports"
        subtitle="Procurement spend analysis by vendor and GST input"
        kpis={kpis}
        columns={columns}
        rows={rows}
        searchKeys={['billNo', 'vendorName', 'productName', 'status']}
        exportName="purchase-reports"
        emptyText="No purchase bills found."
      />

      {/* Purchase Bill Details Modal */}
      {viewingBill && (
        <div className="pr-backdrop" onClick={() => setViewingBill(null)}>
          <div className="pr-modal" onClick={(e) => e.stopPropagation()}>
            {/* Header */}
            <div className="pr-modal-head">
              <div className="pr-modal-title-group">
                <div className="pr-modal-icon">
                  <FileText size={18} />
                </div>
                <div>
                  <h3 className="pr-modal-title">
                    Purchase Bill — {viewingBill.billNo}
                  </h3>
                  <p className="pr-modal-sub">
                    {storeName} • Date: {viewingBill.date}
                  </p>
                </div>
              </div>

              <button
                type="button"
                className="pr-close-btn"
                onClick={() => setViewingBill(null)}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            {/* Supplier & Reference Metadata */}
            <div className="pr-info-box">
              <div className="pr-grid-2">
                <div className="pr-field">
                  <span className="pr-label">SUPPLIER</span>
                  <span className="pr-val">{viewingBill.vendorName}</span>
                  {viewingBill.vendorGstin && (
                    <span className="pr-muted">GSTIN: {viewingBill.vendorGstin}</span>
                  )}
                </div>

                <div className="pr-field pr-right-col">
                  <span className="pr-label">STATUS</span>
                  <div>
                    <StatusBadge status={viewingBill.status} />
                  </div>
                </div>

                <div className="pr-field">
                  <span className="pr-label">PO NUMBER</span>
                  <span className="pr-val pr-mono">{viewingBill.poNumber || '—'}</span>
                </div>

                <div className="pr-field">
                  <span className="pr-label">GRN NUMBER</span>
                  <span className="pr-val pr-mono">{viewingBill.grnNumber || '—'}</span>
                </div>
              </div>
            </div>

            {/* Line Item Breakdown */}
            <div className="pr-table-wrap">
              <table className="pr-item-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>HSN</th>
                    <th>Qty</th>
                    <th className="pr-num">Rate</th>
                    <th>GST %</th>
                    <th className="pr-num">Taxable</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="pr-item-bold">{viewingBill.productName}</td>
                    <td className="pr-mono">{viewingBill.hsn || '—'}</td>
                    <td>
                      {viewingBill.qty} {viewingBill.unit || 'Pcs'}
                    </td>
                    <td className="pr-num">{formatINR(viewingBill.rate)}</td>
                    <td>{viewingBill.gstPct ?? 0}%</td>
                    <td className="pr-num pr-item-bold">
                      {formatINR(viewingBill.taxableAmount)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Payment & Tax Summary */}
            <div className="pr-summary">
              <div className="pr-pay-info">
                <span className="pr-label">PAYMENT MODE</span>
                <span className="pr-val">{viewingBill.paymentMode || '—'}</span>
              </div>

              <div className="pr-totals">
                <div className="pr-total-row">
                  <span>Taxable Amount</span>
                  <span>{formatINR(viewingBill.taxableAmount)}</span>
                </div>
                <div className="pr-total-row">
                  <span>Input Tax Credit (GST)</span>
                  <span>{formatINR(viewingBill.taxAmount)}</span>
                </div>
                <div className="pr-total-row pr-divider">
                  <span>Paid Amount</span>
                  <span>{formatINR(viewingBill.paidAmount)}</span>
                </div>
                <div className="pr-grand-row">
                  <strong>Bill Total</strong>
                  <strong className="pr-grand-amt">
                    {formatINR(viewingBill.totalAmount)}
                  </strong>
                </div>
                {viewingBill.balanceAmount > 0 && (
                  <div className="pr-balance-row">
                    <span>Balance Due</span>
                    <span>{formatINR(viewingBill.balanceAmount)}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="pr-modal-foot">
              <button
                type="button"
                className="pr-close-foot-btn"
                onClick={() => setViewingBill(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}