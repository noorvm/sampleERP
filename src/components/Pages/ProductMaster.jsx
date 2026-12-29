import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { sortByStockStatus } from '../../utils/statusSort';
import { useErp } from '../../context/ErpContext';
import {
  Package,
  Plus,
  Inbox,
  Barcode,
  X,
  Pencil,
  Check,
} from 'lucide-react';

const fmtMoney = (val) =>
  `₹ ${Number(val || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

function getStockStatus(item) {
  const qty = Number(item?.qty ?? 0);
  const threshold = Number(item?.lowStockThreshold ?? 0);
  if (qty <= 0) return 'Out of Stock';
  if (qty <= threshold) return 'Low Stock';
  return 'In Stock';
}

export default function ProductMaster() {
  const navigate = useNavigate();
  const {
    products,
    filterByBranch,
    stockInboxRequests,
    acceptStockInboxRequest,
    updateStockInboxRequest,
  } = useErp();

  const [showInboxModal, setShowInboxModal] = useState(false);
  const [editingReqId, setEditingReqId] = useState(null);
  const [editDraft, setEditDraft] = useState({ addingQty: '', sellExcl: '', mrp: '' });
  const [barcodeModalItem, setBarcodeModalItem] = useState(null);
  const [notice, setNotice] = useState('');

  const scopedProducts = useMemo(
    () => filterByBranch(products),
    [products, filterByBranch]
  );

  const sortedProducts = useMemo(
    () => sortByStockStatus(scopedProducts),
    [scopedProducts]
  );

  const inboxList = Array.isArray(stockInboxRequests) ? stockInboxRequests : [];

  const handleAcceptRequest = (req) => {
    const res = acceptStockInboxRequest(req.reqId);
    if (res) {
      setNotice(
        res.mode === 'updated'
          ? `Added +${res.qty} units to existing product "${res.name}" — synced across inventory.`
          : `Added new product "${res.name}" (+${res.qty} units) — synced across inventory.`
      );
      setTimeout(() => setNotice(''), 4000);
    }
  };

  const startEditRequest = (req) => {
    setEditingReqId(req.reqId);
    setEditDraft({
      addingQty: String(req.addingQty),
      sellExcl: String(req.sellExcl),
      mrp: String(req.mrp),
    });
  };

  const saveEditRequest = (reqId) => {
    updateStockInboxRequest(reqId, editDraft);
    setEditingReqId(null);
  };

  return (
    <div className="pd-page">
      {notice && (
        <div
          className="alert-banner"
          role="status"
          style={{
            marginBottom: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice('')}
            style={{
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              color: 'inherit',
              display: 'inline-flex',
            }}
            aria-label="Dismiss notice"
          >
            <X size={14} />
          </button>
        </div>
      )}

      <div className="pd-card">
        {/* Card Top Header */}
        <div className="pd-header">
          <div className="pd-title-group">
            <Package size={18} className="pd-title-icon" />
            <h2 className="pd-title">Product Details</h2>
          </div>

          <div className="pd-header-actions">
            <span className="pd-count-pill">{sortedProducts.length} Items</span>

            <button
              type="button"
              className="pd-inbox-btn"
              onClick={() => setShowInboxModal(true)}
            >
              <Inbox size={15} />
              <span>Stock Inbox</span>
              {inboxList.length > 0 && (
                <span className="pd-inbox-badge">{inboxList.length}</span>
              )}
            </button>

            <button
              type="button"
              className="pd-add-btn"
              onClick={() => navigate('/purchase/entry')}
            >
              <Plus size={15} />
              <span>Add Product</span>
            </button>
          </div>
        </div>

        {/* Horizontal Scroll Table */}
        <div className="pd-table-wrap">
          <table className="pd-table">
            <thead>
              <tr>
                <th>Product &amp; Brand</th>
                <th>Product Type / Item</th>
                <th>Model / Serial</th>
                <th>HSN</th>
                <th>Qty &amp; Unit</th>
                <th>GST</th>
                <th>MRP</th>
                <th>Purchased</th>
                <th>Margin</th>
                <th>Sell (w/o GST)</th>
                <th>Disc %</th>
                <th>Final (w/ Tax)</th>
                <th>Status</th>
                <th>Barcode</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {sortedProducts.map((item) => {
                const qty = Number(item.qty ?? 0);
                const status = getStockStatus(item);
                const gstPct = Number(item.gstPct ?? 0);
                const cgstPct = gstPct / 2;
                const sgstPct = gstPct / 2;
                const purchased = Number(item.purchasedPrice ?? 0);
                const sellExcl = Number(item.sellPrice ?? 0);
                const marginAmt = sellExcl - purchased;
                const marginPct = purchased > 0 ? (marginAmt / purchased) * 100 : 0;
                const finalIncl = sellExcl * (1 + gstPct / 100);
                const serialCount = Array.isArray(item.serialNumbers)
                  ? item.serialNumbers.length
                  : 0;
                const serialLabel = item.serialNo
                  ? serialCount > 1
                    ? `${item.serialNo} (+${serialCount - 1})`
                    : item.serialNo
                  : '—';
                const statusClass =
                  status === 'In Stock'
                    ? 'pd-status-instock'
                    : status === 'Low Stock'
                    ? 'pos-badge badge-amber'
                    : 'pd-status-outstock';

                return (
                  <tr key={item.id}>
                    {/* Product & Brand */}
                    <td>
                      <div className="pd-prod-link">{item.name}</div>
                      <div className="pd-sub-muted">
                        {item.brand || '—'} • {item.id}
                      </div>
                    </td>

                    {/* Product Type / Item */}
                    <td>
                      <div className="pd-item-bold">
                        {item.itemType || item.category || '—'}
                      </div>
                      <div className="pd-sub-muted">{item.category || '—'}</div>
                    </td>

                    {/* Model / Serial */}
                    <td>
                      <div>{item.modelNo || '—'}</div>
                      <div className="pd-sub-muted">{serialLabel}</div>
                    </td>

                    {/* HSN */}
                    <td className="pd-nowrap">{item.hsnCode || '—'}</td>

                    {/* Qty & Unit */}
                    <td className="pd-bold pd-nowrap tabular-nums">
                      {qty} {item.unit || 'Pcs'}
                    </td>

                    {/* GST Pill */}
                    <td className="pd-nowrap">
                      <span className="pd-gst-pill">
                        {gstPct}% ({cgstPct}/{sgstPct})
                      </span>
                    </td>

                    {/* MRP */}
                    <td className="pd-nowrap tabular-nums">{fmtMoney(item.mrp)}</td>

                    {/* Purchased */}
                    <td className="pd-nowrap tabular-nums">{fmtMoney(purchased)}</td>

                    {/* Margin */}
                    <td className="pd-nowrap tabular-nums">
                      <div className="pd-margin-pct">{marginPct.toFixed(2)}%</div>
                      <div className="pd-sub-muted">({fmtMoney(marginAmt)})</div>
                    </td>

                    {/* Sell (w/o GST) */}
                    <td className="pd-nowrap tabular-nums">{fmtMoney(sellExcl)}</td>

                    {/* Disc % */}
                    <td className="pd-nowrap tabular-nums">{item.discountPct ?? 0}%</td>

                    {/* Final (w/ Tax) */}
                    <td className="pd-bold pd-nowrap tabular-nums">
                      {fmtMoney(finalIncl)}
                    </td>

                    {/* Status */}
                    <td className="pd-nowrap">
                      <span className={statusClass}>{status}</span>
                    </td>

                    {/* Barcode Button */}
                    <td>
                      <button
                        type="button"
                        className="pd-barcode-btn"
                        title={`Barcode ${item.barcode || item.id}`}
                        onClick={() => setBarcodeModalItem(item)}
                      >
                        <Barcode size={15} />
                      </button>
                    </td>

                    {/* Direct Stock Entry Action */}
                    <td className="pd-nowrap">
                      <button
                        type="button"
                        className="pos-btn pos-btn-primary pos-btn-sm"
                        onClick={() =>
                          navigate('/inventory/stock-entry', {
                            state: { openProductId: item.id },
                          })
                        }
                      >
                        <Plus size={13} />
                        Add Stock
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* ================= STOCK ADDITION APPROVAL INBOX MODAL ================= */}
      {showInboxModal && (
        <div
          className="pd-backdrop"
          onClick={() => setShowInboxModal(false)}
        >
          <div
            className="si-modal"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="si-header">
              <div className="si-header-left">
                <div className="si-header-icon">
                  <Inbox size={19} />
                </div>
                <div>
                  <div className="si-title-row">
                    <h2 className="si-title">Stock Addition Approval Inbox</h2>
                    <span className="si-pending-pill">
                      {inboxList.length} Pending
                    </span>
                  </div>
                  <p className="si-subtitle">
                    Accountant stock entries awaiting admin permission
                  </p>
                </div>
              </div>

              <button
                type="button"
                className="si-close-btn"
                onClick={() => setShowInboxModal(false)}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            {/* Request Cards List */}
            <div className="si-body">
              {inboxList.length === 0 ? (
                <div className="si-empty">
                  All stock addition requests have been reviewed.
                </div>
              ) : (
                inboxList.map((req) => {
                  const isEditing = editingReqId === req.reqId;
                  return (
                    <div key={req.reqId} className="si-req-card">
                      {/* Card Top Metadata & Action Buttons */}
                      <div className="si-req-top">
                        <div className="si-req-meta">
                          <span className="si-req-id">{req.reqId}</span>
                          <span className="si-submitter">
                            Submitted by <strong>{req.submittedBy}</strong> •{' '}
                            {req.role} • {req.timestamp}
                          </span>
                        </div>

                        <div className="si-req-actions">
                          {isEditing ? (
                            <button
                              type="button"
                              className="si-edit-btn"
                              onClick={() => saveEditRequest(req.reqId)}
                            >
                              <Check size={14} />
                              <span>Save</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              className="si-edit-btn"
                              onClick={() => startEditRequest(req)}
                            >
                              <Pencil size={14} />
                              <span>Edit</span>
                            </button>
                          )}

                          <button
                            type="button"
                            className="si-accept-btn"
                            onClick={() => handleAcceptRequest(req)}
                          >
                            <Check size={14} />
                            <span>Accept</span>
                          </button>
                        </div>
                      </div>

                      {/* Product Title & Stock Adding Pill */}
                      <div className="si-prod-row">
                        <div>
                          <div className="si-prod-name">{req.productName}</div>
                          <div className="si-prod-brand">
                            Brand: <strong>{req.brand}</strong>
                          </div>
                        </div>

                        <div className="si-prod-badges">
                          <span className="si-cat-badge">
                            {req.itemType} • {req.category}
                          </span>
                          {isEditing ? (
                            <input
                              type="number"
                              min="1"
                              className="si-inline-input"
                              style={{ width: '80px' }}
                              value={editDraft.addingQty}
                              onChange={(e) =>
                                setEditDraft({ ...editDraft, addingQty: e.target.value })
                              }
                            />
                          ) : (
                            <span className="si-adding-badge">
                              Stock Adding: +{req.addingQty} {req.unit}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* 5x2 Gray Specs Grid */}
                      <div className="si-specs-box">
                        <div className="si-spec">
                          <span className="si-spec-label">Model / Serial</span>
                          <span className="si-spec-val">{req.modelSerial}</span>
                        </div>

                        <div className="si-spec">
                          <span className="si-spec-label">Batch No</span>
                          <span className="si-spec-val">{req.batchNo}</span>
                        </div>

                        <div className="si-spec">
                          <span className="si-spec-label">HSN</span>
                          <span className="si-spec-val">{req.hsn}</span>
                        </div>

                        <div className="si-spec">
                          <span className="si-spec-label">GST %</span>
                          <span className="si-spec-val">
                            {req.gstPct}% ({req.cgstPct}/{req.sgstPct})
                          </span>
                        </div>

                        <div className="si-spec">
                          <span className="si-spec-label">MRP</span>
                          {isEditing ? (
                            <input
                              type="number"
                              className="si-inline-input"
                              value={editDraft.mrp}
                              onChange={(e) =>
                                setEditDraft({ ...editDraft, mrp: e.target.value })
                              }
                            />
                          ) : (
                            <span className="si-spec-val">{fmtMoney(req.mrp)}</span>
                          )}
                        </div>

                        <div className="si-spec">
                          <span className="si-spec-label">Purchased</span>
                          <span className="si-spec-val">
                            {fmtMoney(req.purchased)}
                          </span>
                        </div>

                        <div className="si-spec">
                          <span className="si-spec-label">Margin</span>
                          <span className="si-spec-val si-margin-green">
                            {Number(req.marginPct).toFixed(2)}% (
                            {fmtMoney(req.marginAmt)})
                          </span>
                        </div>

                        <div className="si-spec">
                          <span className="si-spec-label">Sell w/o GST</span>
                          {isEditing ? (
                            <input
                              type="number"
                              className="si-inline-input"
                              value={editDraft.sellExcl}
                              onChange={(e) =>
                                setEditDraft({
                                  ...editDraft,
                                  sellExcl: e.target.value,
                                })
                              }
                            />
                          ) : (
                            <span className="si-spec-val">
                              {fmtMoney(req.sellExcl)}
                            </span>
                          )}
                        </div>

                        <div className="si-spec">
                          <span className="si-spec-label">Disc %</span>
                          <span className="si-spec-val">{req.discPct}%</span>
                        </div>

                        <div className="si-spec">
                          <span className="si-spec-label">Final Price w/ Tax</span>
                          <span className="si-spec-val">
                            {fmtMoney(req.finalIncl)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* Barcode Quick Preview Modal */}
      {barcodeModalItem && (
        <div
          className="pd-backdrop"
          onClick={() => setBarcodeModalItem(null)}
        >
          <div
            className="pd-bc-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="pd-bc-head">
              <strong>Barcode Label — {barcodeModalItem.id}</strong>
              <button
                type="button"
                className="si-close-btn"
                onClick={() => setBarcodeModalItem(null)}
              >
                <X size={16} />
              </button>
            </div>
            <div className="pd-bc-body">
              <div className="pd-bc-name">{barcodeModalItem.name}</div>
              <div className="pd-bc-bars">||||| || |||| ||| ||||| ||||</div>
              <div className="pd-bc-code">
                {barcodeModalItem.barcode || barcodeModalItem.id}
              </div>
              <div className="pd-bc-mrp">
                MRP: {fmtMoney(barcodeModalItem.mrp)}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
