import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { sortByStockStatus } from '../../utils/statusSort';
import {
  Package,
  Plus,
  Inbox,
  Barcode,
  X,
  Pencil,
  Check,
} from 'lucide-react';

const INITIAL_PRODUCTS = [
  {
    id: 'PRD-101',
    name: 'Mobile Phones',
    brand: '—',
    itemType: 'Mobile Phones',
    category: 'Electronics & Appliances',
    branch: 'Main Store',
    model: '—',
    serial: '—',
    batchNo: '—',
    hsn: '—',
    qty: 0,
    unit: 'PCS',
    gstPct: 0,
    cgstPct: 0,
    sgstPct: 0,
    mrp: 0,
    purchased: 0,
    marginPct: 0,
    marginAmt: 0,
    sellExcl: 0,
    discPct: 0,
    finalIncl: 0,
  },
  {
    id: 'PRD-102',
    name: 'LED TV',
    brand: '—',
    itemType: 'LED TV',
    category: 'Electronics & Appliances',
    branch: 'Main Store',
    model: '—',
    serial: '—',
    batchNo: '—',
    hsn: '—',
    qty: 0,
    unit: 'PCS',
    gstPct: 0,
    cgstPct: 0,
    sgstPct: 0,
    mrp: 0,
    purchased: 0,
    marginPct: 0,
    marginAmt: 0,
    sellExcl: 0,
    discPct: 0,
    finalIncl: 0,
  },
  {
    id: 'PRD-103',
    name: 'Refrigerators',
    brand: '—',
    itemType: 'Refrigerators',
    category: 'Electronics & Appliances',
    branch: 'Main Store',
    model: '—',
    serial: '—',
    batchNo: '—',
    hsn: '—',
    qty: 0,
    unit: 'PCS',
    gstPct: 0,
    cgstPct: 0,
    sgstPct: 0,
    mrp: 0,
    purchased: 0,
    marginPct: 0,
    marginAmt: 0,
    sellExcl: 0,
    discPct: 0,
    finalIncl: 0,
  },
  {
    id: 'PRD-104',
    name: 'Washing Machines',
    brand: '—',
    itemType: 'Washing Machines',
    category: 'Electronics & Appliances',
    branch: 'Main Store',
    model: '—',
    serial: '—',
    batchNo: '—',
    hsn: '—',
    qty: 0,
    unit: 'PCS',
    gstPct: 0,
    cgstPct: 0,
    sgstPct: 0,
    mrp: 0,
    purchased: 0,
    marginPct: 0,
    marginAmt: 0,
    sellExcl: 0,
    discPct: 0,
    finalIncl: 0,
  },
  {
    id: 'PRD-105',
    name: 'Laptops',
    brand: '—',
    itemType: 'Laptops',
    category: 'Electronics & Appliances',
    branch: 'Main Store',
    model: '—',
    serial: '—',
    batchNo: '—',
    hsn: '—',
    qty: 0,
    unit: 'PCS',
    gstPct: 0,
    cgstPct: 0,
    sgstPct: 0,
    mrp: 0,
    purchased: 0,
    marginPct: 0,
    marginAmt: 0,
    sellExcl: 0,
    discPct: 0,
    finalIncl: 0,
  },
  {
    id: 'PRD-106',
    name: 'Mixer Grinder',
    brand: '—',
    itemType: 'Mixer Grinder',
    category: 'Electronics & Appliances',
    branch: 'Main Store',
    model: '—',
    serial: '—',
    batchNo: '—',
    hsn: '—',
    qty: 0,
    unit: 'PCS',
    gstPct: 0,
    cgstPct: 0,
    sgstPct: 0,
    mrp: 0,
    purchased: 0,
    marginPct: 0,
    marginAmt: 0,
    sellExcl: 0,
    discPct: 0,
    finalIncl: 0,
  },
  {
    id: 'PRD-107',
    name: 'Ceiling Fans',
    brand: '—',
    itemType: 'Ceiling Fans',
    category: 'Electronics & Appliances',
    branch: 'Main Store',
    model: '—',
    serial: '—',
    batchNo: '—',
    hsn: '—',
    qty: 0,
    unit: 'PCS',
    gstPct: 0,
    cgstPct: 0,
    sgstPct: 0,
    mrp: 0,
    purchased: 0,
    marginPct: 0,
    marginAmt: 0,
    sellExcl: 0,
    discPct: 0,
    finalIncl: 0,
  },
  {
    id: 'PRD-108',
    name: 'Chargers & Cables',
    brand: '—',
    itemType: 'Chargers & Cables',
    category: 'Electronics & Appliances',
    branch: 'Main Store',
    model: '—',
    serial: '—',
    batchNo: '—',
    hsn: '—',
    qty: 0,
    unit: 'PCS',
    gstPct: 0,
    cgstPct: 0,
    sgstPct: 0,
    mrp: 0,
    purchased: 0,
    marginPct: 0,
    marginAmt: 0,
    sellExcl: 0,
    discPct: 0,
    finalIncl: 0,
  },
  {
    id: 'PRD-109',
    name: 'Air Conditioners',
    brand: '—',
    itemType: 'Air Conditioners',
    category: 'Electronics & Appliances',
    branch: 'Main Store',
    model: '—',
    serial: '—',
    batchNo: '—',
    hsn: '—',
    qty: 0,
    unit: 'PCS',
    gstPct: 0,
    cgstPct: 0,
    sgstPct: 0,
    mrp: 0,
    purchased: 0,
    marginPct: 0,
    marginAmt: 0,
    sellExcl: 0,
    discPct: 0,
    finalIncl: 0,
  },
  {
    id: 'PRD-110',
    name: 'Water Purifiers',
    brand: '—',
    itemType: 'Water Purifiers',
    category: 'Electronics & Appliances',
    branch: 'Main Store',
    model: '—',
    serial: '—',
    batchNo: '—',
    hsn: '—',
    qty: 0,
    unit: 'PCS',
    gstPct: 0,
    cgstPct: 0,
    sgstPct: 0,
    mrp: 0,
    purchased: 0,
    marginPct: 0,
    marginAmt: 0,
    sellExcl: 0,
    discPct: 0,
    finalIncl: 0,
  },
];

const INITIAL_INBOX_REQUESTS = [
  {
    reqId: 'REQ-1041',
    branch: 'Main Store',
    submittedBy: 'Rahul Menon',
    role: 'Accountant',
    timestamp: '2026-12-11 03:45 PM',
    productName: 'Samsung Galaxy A55 5G',
    brand: 'Samsung',
    itemType: 'Mobile Phones',
    category: 'Electronics & Appliances',
    addingQty: 25,
    unit: 'PCS',
    modelSerial: 'SM-A556E',
    batchNo: 'BAT-2612M',
    hsn: '8517',
    gstPct: 18,
    cgstPct: 9,
    sgstPct: 9,
    mrp: 39999,
    purchased: 31500,
    marginPct: 4.92,
    marginAmt: 1550,
    sellExcl: 33050,
    discPct: 2,
    finalIncl: 38219,
  },
  {
    reqId: 'REQ-1042',
    branch: 'Main Store',
    submittedBy: 'Anjali Nair',
    role: 'Accountant',
    timestamp: '2026-12-11 04:10 PM',
    productName: 'LG 43" 4K Smart UHD TV',
    brand: 'LG',
    itemType: 'LED TV',
    category: 'Electronics & Appliances',
    addingQty: 8,
    unit: 'PCS',
    modelSerial: '43UR7500',
    batchNo: 'BAT-2612L',
    hsn: '8528',
    gstPct: 18,
    cgstPct: 9,
    sgstPct: 9,
    mrp: 34990,
    purchased: 26000,
    marginPct: 7.56,
    marginAmt: 1966,
    sellExcl: 27966,
    discPct: 0,
    finalIncl: 33000,
  },
  {
    reqId: 'REQ-1043',
    branch: 'Main Store',
    submittedBy: 'Fathima Beevi',
    role: 'Accountant',
    timestamp: '2026-12-12 10:15 AM',
    productName: 'Dell Inspiron 15 3530 Laptop',
    brand: 'Dell',
    itemType: 'Laptops',
    category: 'Electronics & Appliances',
    addingQty: 12,
    unit: 'PCS',
    modelSerial: 'INSP-3530-I5',
    batchNo: 'BAT-2612D',
    hsn: '8471',
    gstPct: 18,
    cgstPct: 9,
    sgstPct: 9,
    mrp: 58990,
    purchased: 46500,
    marginPct: 7.53,
    marginAmt: 3500,
    sellExcl: 50000,
    discPct: 0,
    finalIncl: 59000,
  },
  {
    reqId: 'REQ-1044',
    branch: 'Main Store',
    submittedBy: 'Deepak Menon',
    role: 'Accountant',
    timestamp: '2026-12-12 11:30 AM',
    productName: 'Bosch 7kg Front Load Washing Machine',
    brand: 'Bosch',
    itemType: 'Washing Machines',
    category: 'Electronics & Appliances',
    addingQty: 6,
    unit: 'PCS',
    modelSerial: 'WAJ2426WIN',
    batchNo: 'BAT-2612B',
    hsn: '8450',
    gstPct: 18,
    cgstPct: 9,
    sgstPct: 9,
    mrp: 34490,
    purchased: 25800,
    marginPct: 8.53,
    marginAmt: 2200,
    sellExcl: 28000,
    discPct: 0,
    finalIncl: 33040,
  },
];

const fmtMoney = (val) =>
  `₹ ${Number(val || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export default function ProductMaster() {
  const navigate = useNavigate();
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [inboxRequests, setInboxRequests] = useState(INITIAL_INBOX_REQUESTS);
  const [showInboxModal, setShowInboxModal] = useState(false);
  const [editingReqId, setEditingReqId] = useState(null);
  const [editDraft, setEditDraft] = useState({ addingQty: '', sellExcl: '', mrp: '' });
  const [barcodeModalItem, setBarcodeModalItem] = useState(null);

  const sortedProducts = useMemo(() => sortByStockStatus(products), [products]);

  const handleAcceptRequest = (req) => {
    const newSku = {
      id: `PRD-${101 + products.length}`,
      name: req.productName,
      brand: req.brand,
      itemType: req.itemType,
      category: req.category,
      branch: req.branch,
      model: req.modelSerial,
      serial: '—',
      batchNo: req.batchNo,
      hsn: req.hsn,
      qty: req.addingQty,
      unit: req.unit,
      gstPct: req.gstPct,
      cgstPct: req.cgstPct,
      sgstPct: req.sgstPct,
      mrp: req.mrp,
      purchased: req.purchased,
      marginPct: req.marginPct,
      marginAmt: req.marginAmt,
      sellExcl: req.sellExcl,
      discPct: req.discPct,
      finalIncl: req.finalIncl,
    };

    setProducts((prev) => [newSku, ...prev]);
    setInboxRequests((prev) => prev.filter((item) => item.reqId !== req.reqId));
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
    setInboxRequests((prev) =>
      prev.map((item) => {
        if (item.reqId !== reqId) return item;
        const qty = Number(editDraft.addingQty) || item.addingQty;
        const sell = Number(editDraft.sellExcl) || item.sellExcl;
        const mrp = Number(editDraft.mrp) || item.mrp;
        const marginAmt = sell - item.purchased;
        const marginPct =
          item.purchased > 0
            ? Number(((marginAmt / item.purchased) * 100).toFixed(2))
            : 0;
        const finalIncl = Number((sell * (1 + item.gstPct / 100)).toFixed(2));
        return {
          ...item,
          addingQty: qty,
          sellExcl: sell,
          mrp,
          marginAmt,
          marginPct,
          finalIncl,
        };
      })
    );
    setEditingReqId(null);
  };

  return (
    <div className="pd-page">
      <div className="pd-card">
        {/* Card Top Header */}
        <div className="pd-header">
          <div className="pd-title-group">
            <Package size={18} className="pd-title-icon" />
            <h2 className="pd-title">Product Details</h2>
          </div>

          <div className="pd-header-actions">
            <span className="pd-count-pill">{products.length} Items</span>

            <button
              type="button"
              className="pd-inbox-btn"
              onClick={() => setShowInboxModal(true)}
            >
              <Inbox size={15} />
              <span>Stock Inbox</span>
              {inboxRequests.length > 0 && (
                <span className="pd-inbox-badge">{inboxRequests.length}</span>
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
                <th>Batch No</th>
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
              </tr>
            </thead>
            <tbody>
              {sortedProducts.map((item) => {
                const inStock = item.qty > 0;
                return (
                  <tr key={item.id}>
                    {/* Product & Brand */}
                    <td>
                      <div className="pd-prod-link">{item.name}</div>
                      <div className="pd-sub-muted">
                        {item.brand} • {item.id}
                      </div>
                    </td>

                    {/* Product Type / Item */}
                    <td>
                      <div className="pd-item-bold">{item.itemType}</div>
                      <div className="pd-sub-muted">{item.category}</div>
                    </td>

                    {/* Model / Serial */}
                    <td>
                      <div>{item.model}</div>
                      <div className="pd-sub-muted">{item.serial}</div>
                    </td>

                    {/* Batch No */}
                    <td className="pd-nowrap">{item.batchNo}</td>

                    {/* HSN */}
                    <td className="pd-nowrap">{item.hsn}</td>

                    {/* Qty & Unit */}
                    <td className="pd-bold pd-nowrap">
                      {item.qty} {item.unit}
                    </td>

                    {/* GST Pill */}
                    <td className="pd-nowrap">
                      <span className="pd-gst-pill">
                        {item.gstPct}% ({item.cgstPct}/{item.sgstPct})
                      </span>
                    </td>

                    {/* MRP */}
                    <td className="pd-nowrap">{fmtMoney(item.mrp)}</td>

                    {/* Purchased */}
                    <td className="pd-nowrap">{fmtMoney(item.purchased)}</td>

                    {/* Margin */}
                    <td className="pd-nowrap">
                      <div className="pd-margin-pct">
                        {Number(item.marginPct).toFixed(2)}%
                      </div>
                      <div className="pd-sub-muted">({fmtMoney(item.marginAmt)})</div>
                    </td>

                    {/* Sell (w/o GST) */}
                    <td className="pd-nowrap">{fmtMoney(item.sellExcl)}</td>

                    {/* Disc % */}
                    <td className="pd-nowrap">{item.discPct}%</td>

                    {/* Final (w/ Tax) */}
                    <td className="pd-bold pd-nowrap">{fmtMoney(item.finalIncl)}</td>

                    {/* Status */}
                    <td className="pd-nowrap">
                      <span
                        className={
                          inStock ? 'pd-status-instock' : 'pd-status-outstock'
                        }
                      >
                        {inStock ? 'In Stock' : 'Out of Stock'}
                      </span>
                    </td>

                    {/* Barcode Button */}
                    <td>
                      <button
                        type="button"
                        className="pd-barcode-btn"
                        title={`Barcode ${item.id}`}
                        onClick={() => setBarcodeModalItem(item)}
                      >
                        <Barcode size={15} />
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
                      {inboxRequests.length} Pending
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
              {inboxRequests.length === 0 ? (
                <div className="si-empty">
                  All stock addition requests have been reviewed.
                </div>
              ) : (
                inboxRequests.map((req) => {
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
                          <span className="si-adding-badge">
                            Stock Adding: +{req.addingQty} {req.unit}
                          </span>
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
              <div className="pd-bc-code">{barcodeModalItem.id}-890124</div>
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