import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Plus,
  Search,
  RotateCcw,
  IndianRupee,
  PackageCheck,
  Eye,
  Download,
  Printer,
  X,
} from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SalesBillingTabs from '../common/SalesBillingTabs';

const REASONS = [
  'Defective / Damaged',
  'Wrong Item',
  'Customer Changed Mind',
  'Warranty Replacement',
  'Billing Error',
];

const REFUND_MODES = ['Credit Note', 'Cash', 'UPI', 'Bank Transfer'];

const STATUS_BADGE = {
  Issued: 'sb-badge sb-badge-blue',
  Refunded: 'sb-badge sb-badge-green',
};

function round2(n) {
  return Number((Number(n) || 0).toFixed(2));
}

export default function SalesReturns() {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    salesReturns,
    salesBills,
    products,
    filterByBranch,
    getBranchName,
    companySettings,
    addSalesReturn,
  } = useErp();

  const scopedReturns = useMemo(() => filterByBranch(salesReturns), [salesReturns, filterByBranch]);
  const scopedBills = useMemo(() => filterByBranch(salesBills), [salesBills, filterByBranch]);
  const scopedProducts = useMemo(() => filterByBranch(products), [products, filterByBranch]);

  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState('');
  const [viewingReturn, setViewingReturn] = useState(null);
  const [toast, setToast] = useState({ msg: '', type: '' });

  const [form, setForm] = useState({
    invoiceNo: '',
    customerName: '',
    customerGstin: '',
    branchId: '',
    productId: '',
    qty: 1,
    rate: '',
    gstPct: 18,
    reason: REASONS[0],
    refundMode: REFUND_MODES[0],
    restock: true,
    notes: '',
  });

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast({ msg: '', type: '' }), 3500);
  };

  const applyInvoice = (inv) => {
    if (!inv) return;
    const firstItem = Array.isArray(inv.items) && inv.items.length > 0 ? inv.items[0] : null;
    setForm((prev) => ({
      ...prev,
      invoiceNo: inv.id,
      customerName: inv.customerName || 'Walk-in Customer',
      customerGstin: inv.customerGstin || '',
      branchId: inv.branchId || '',
      productId: firstItem?.productId || prev.productId || scopedProducts[0]?.id || '',
      qty: firstItem ? Number(firstItem.qty || 1) : 1,
      rate: firstItem ? String(firstItem.rate ?? '') : prev.rate,
      gstPct: firstItem ? Number(firstItem.effGstPct ?? firstItem.gstPct ?? 18) : prev.gstPct,
    }));
  };

  useEffect(() => {
    const incoming = location.state?.fromInvoice;
    if (!incoming) return;
    setShowForm(true);
    applyInvoice(incoming);
    navigate(location.pathname, { replace: true, state: null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.state, location.pathname, navigate]);

  const handleInvoiceChange = (invoiceId) => {
    if (!invoiceId) {
      setForm((prev) => ({ ...prev, invoiceNo: '' }));
      return;
    }
    const found = salesBills.find((b) => b.id === invoiceId);
    if (found) applyInvoice(found);
  };

  const handleProductChange = (productId) => {
    const prod = products.find((p) => p.id === productId);
    setForm((prev) => ({
      ...prev,
      productId,
      rate: prod ? String(prod.sellPrice ?? '') : prev.rate,
      gstPct: prod ? Number(prod.gstPct ?? 18) : prev.gstPct,
      branchId: prev.branchId || prod?.branchId || '',
    }));
  };

  const selectedProduct = useMemo(
    () => products.find((p) => p.id === form.productId) || null,
    [products, form.productId]
  );

  const previewTotals = useMemo(() => {
    const qty = Math.max(0, Number(form.qty) || 0);
    const rate = Math.max(0, Number(form.rate) || 0);
    const gstPct = Math.max(0, Number(form.gstPct) || 0);
    const subtotal = round2(qty * rate);
    const gstAmount = round2((subtotal * gstPct) / 100);
    const totalAmount = round2(subtotal + gstAmount);
    return { subtotal, gstAmount, totalAmount };
  }, [form.qty, form.rate, form.gstPct]);

  const kpis = useMemo(() => {
    const totalValue = scopedReturns.reduce((s, r) => s + Number(r.totalAmount || 0), 0);
    const unitsRestocked = scopedReturns
      .filter((r) => r.restock)
      .reduce((s, r) => s + (r.items || []).reduce((a, it) => a + Number(it.qty || 0), 0), 0);
    return { count: scopedReturns.length, totalValue, unitsRestocked };
  }, [scopedReturns]);

  const filteredReturns = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return scopedReturns;
    return scopedReturns.filter(
      (r) =>
        String(r.id).toLowerCase().includes(q) ||
        String(r.invoiceNo || '').toLowerCase().includes(q) ||
        String(r.customerName || '').toLowerCase().includes(q) ||
        String(r.reason || '').toLowerCase().includes(q)
    );
  }, [scopedReturns, search]);

  const handleCreateReturn = (e) => {
    e.preventDefault();
    if (!selectedProduct) {
      showToast('Select a returned product.', 'error');
      return;
    }
    const qty = Number(form.qty);
    if (!Number.isFinite(qty) || qty <= 0) {
      showToast('Enter a valid return quantity.', 'error');
      return;
    }
    if (!previewTotals.totalAmount) {
      showToast('Enter a valid unit rate.', 'error');
      return;
    }

    const created = addSalesReturn({
      branchId: form.branchId || selectedProduct.branchId,
      invoiceNo: form.invoiceNo,
      customerName: form.customerName.trim() || 'Walk-in Customer',
      customerGstin: form.customerGstin,
      reason: form.reason,
      refundMode: form.refundMode,
      restock: form.restock,
      notes: form.notes,
      items: [
        {
          productId: selectedProduct.id,
          name: selectedProduct.name,
          hsnCode: selectedProduct.hsnCode || '',
          unit: selectedProduct.unit || 'Pcs',
          qty,
          rate: Number(form.rate),
          gstPct: Number(form.gstPct),
          taxAmount: previewTotals.gstAmount,
          totalAmount: previewTotals.totalAmount,
        },
      ],
      subtotal: previewTotals.subtotal,
      gstAmount: previewTotals.gstAmount,
      totalAmount: previewTotals.totalAmount,
    });

    showToast(
      `Credit Note ${created.id} created${created.restock ? ` • +${qty} ${selectedProduct.unit} restocked` : ''}.`
    );
    setShowForm(false);
    setForm({
      invoiceNo: '',
      customerName: '',
      customerGstin: '',
      branchId: '',
      productId: '',
      qty: 1,
      rate: '',
      gstPct: 18,
      reason: REASONS[0],
      refundMode: REFUND_MODES[0],
      restock: true,
      notes: '',
    });
  };

  const handleDownloadNote = (note) => {
    const lines = [
      companySettings.companyName,
      `GSTIN: ${companySettings.gstNumber}`,
      '--------------------------------------------------',
      `CREDIT NOTE: ${note.id}`,
      `DATE: ${note.date}     STORE: ${getBranchName(note.branchId)}`,
      note.invoiceNo ? `AGAINST INVOICE: ${note.invoiceNo}` : '',
      `CUSTOMER: ${note.customerName}`,
      `REASON: ${note.reason}`,
      `MODE: ${note.refundMode}   RESTOCKED: ${note.restock ? 'Yes' : 'No'}`,
      '--------------------------------------------------',
      ...(note.items || []).map(
        (it) =>
          `${it.name} | ${it.qty} ${it.unit} x Rs.${Number(it.rate).toFixed(2)} | GST ${it.gstPct}% = Rs.${Number(it.totalAmount).toFixed(2)}`
      ),
      '--------------------------------------------------',
      `Subtotal: Rs.${Number(note.subtotal || 0).toFixed(2)}`,
      `GST: Rs.${Number(note.gstAmount || 0).toFixed(2)}`,
      `Total Credit/Refund: Rs.${Number(note.totalAmount || 0).toFixed(2)}`,
    ].filter(Boolean);

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${note.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="sb-page">
      <SalesBillingTabs />
      <div className="sb-header">
        <div>
          <p className="sb-subtitle">
            Process customer returns, issue GST credit notes, and automatically restock returned items.
          </p>
        </div>
        <div className="sb-header-actions">
          <button
            type="button"
            className="sb-btn sb-btn-primary"
            onClick={() => setShowForm((v) => !v)}
          >
            <Plus size={15} />
            <span>{showForm ? 'Close Return Form' : 'New Return / Credit Note'}</span>
          </button>
        </div>
      </div>

      <div className="sb-page-body">
      {toast.msg && (
        <div className={`sb-toast${toast.type ? ` is-${toast.type}` : ''}`}>
          <span>{toast.msg}</span>
        </div>
      )}

      {/* KPI Strip */}
      <div className="sb-kpis" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
        <div className="sb-kpi-card">
          <div>
            <div className="sb-kpi-label">Total Credit Notes</div>
            <div className="sb-kpi-val">{kpis.count}</div>
            <div className="sb-kpi-sub">Sales return entries</div>
          </div>
          <div className="sb-kpi-icon"><RotateCcw size={18} /></div>
        </div>
        <div className="sb-kpi-card">
          <div>
            <div className="sb-kpi-label">Total Refund / Credit Value</div>
            <div className="sb-kpi-val">{formatINR(kpis.totalValue)}</div>
            <div className="sb-kpi-sub">Incl. GST reversal</div>
          </div>
          <div className="sb-kpi-icon"><IndianRupee size={18} /></div>
        </div>
        <div className="sb-kpi-card">
          <div>
            <div className="sb-kpi-label">Units Restocked</div>
            <div className="sb-kpi-val">{kpis.unitsRestocked}</div>
            <div className="sb-kpi-sub">Returned back to inventory</div>
          </div>
          <div className="sb-kpi-icon"><PackageCheck size={18} /></div>
        </div>
      </div>

      {/* Create Return Form */}
      {showForm && (
        <form className="sb-card" onSubmit={handleCreateReturn}>
          <div className="sb-card-head">
            <h2 className="sb-card-title">Create Sales Return / Credit Note</h2>
          </div>

          <div className="sb-form-grid-3">
            <div>
              <label className="sb-label">Against Invoice (Optional)</label>
              <select
                className="sb-select"
                value={form.invoiceNo}
                onChange={(e) => handleInvoiceChange(e.target.value)}
              >
                <option value="">-- Direct / Select Invoice --</option>
                {scopedBills.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.id} • {b.customerName} ({formatINR(b.totalAmount)})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="sb-label">Customer Name *</label>
              <input
                type="text"
                className="sb-input"
                placeholder="Customer Name"
                value={form.customerName}
                onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="sb-label">Customer GSTIN</label>
              <input
                type="text"
                className="sb-input"
                placeholder="Optional"
                value={form.customerGstin}
                onChange={(e) => setForm({ ...form, customerGstin: e.target.value.toUpperCase() })}
              />
            </div>
          </div>

          <div className="sb-form-grid-3">
            <div>
              <label className="sb-label">Returned Product *</label>
              <select
                className="sb-select"
                value={form.productId}
                onChange={(e) => handleProductChange(e.target.value)}
                required
              >
                <option value="">-- Select Product --</option>
                {scopedProducts.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.id} • {p.name} (Stock: {p.qty} {p.unit})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="sb-label">Return Qty *</label>
              <input
                type="number"
                min="1"
                className="sb-input"
                value={form.qty}
                onChange={(e) => setForm({ ...form, qty: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="sb-label">Unit Rate (₹, excl. GST) *</label>
              <input
                type="number"
                min="0"
                step="0.01"
                className="sb-input"
                value={form.rate}
                onChange={(e) => setForm({ ...form, rate: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="sb-form-grid-3">
            <div>
              <label className="sb-label">GST %</label>
              <select
                className="sb-select"
                value={form.gstPct}
                onChange={(e) => setForm({ ...form, gstPct: Number(e.target.value) })}
              >
                <option value="0">0%</option>
                <option value="5">5%</option>
                <option value="12">12%</option>
                <option value="18">18%</option>
                <option value="28">28%</option>
              </select>
            </div>
            <div>
              <label className="sb-label">Return Reason</label>
              <select
                className="sb-select"
                value={form.reason}
                onChange={(e) => setForm({ ...form, reason: e.target.value })}
              >
                {REASONS.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="sb-label">Settlement / Refund Mode</label>
              <select
                className="sb-select"
                value={form.refundMode}
                onChange={(e) => setForm({ ...form, refundMode: e.target.value })}
              >
                {REFUND_MODES.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="sb-label">Remarks / Condition Notes</label>
            <input
              type="text"
              className="sb-input"
              placeholder="e.g. Unopened box, verified by store manager"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </div>

          <div className="sb-summary-box" style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
            <label className="sb-check-row">
              <input
                type="checkbox"
                checked={form.restock}
                onChange={(e) => setForm({ ...form, restock: e.target.checked })}
              />
              <span>Add returned quantity back to stock inventory</span>
            </label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap', fontSize: '12.5px' }}>
              <span>Taxable: <strong>{formatINR(previewTotals.subtotal)}</strong></span>
              <span>GST: <strong>{formatINR(previewTotals.gstAmount)}</strong></span>
              <span style={{ color: '#1d64b8', fontWeight: 700, fontSize: '14px' }}>
                Credit Total: {formatINR(previewTotals.totalAmount)}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
            <button type="button" className="sb-btn" onClick={() => setShowForm(false)}>
              Cancel
            </button>
            <button type="submit" className="sb-btn sb-btn-primary">
              Issue Credit Note
            </button>
          </div>
        </form>
      )}

      {/* Returns Table */}
      <div className="sb-card sb-card-flush">
        <div className="sb-toolbar">
          <div className="sb-search-wrap">
            <Search size={15} className="sb-search-icon" />
            <input
              type="text"
              className="sb-search-input"
              placeholder="Search Credit Note #, Invoice #, Customer, or Reason..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="sb-table-wrap">
          <table className="sb-table">
            <thead>
              <tr>
                <th>Credit Note</th>
                <th>Date</th>
                <th>Invoice Ref</th>
                <th>Customer</th>
                <th>Reason</th>
                <th>Refund Mode</th>
                <th>Restocked</th>
                <th className="is-num">Total</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredReturns.length === 0 ? (
                <tr>
                  <td colSpan={10} className="sb-empty">
                    No sales returns or credit notes found.
                  </td>
                </tr>
              ) : (
                filteredReturns.map((note) => (
                  <tr key={note.id}>
                    <td>
                      <button
                        type="button"
                        className="sb-cell-link"
                        onClick={() => setViewingReturn(note)}
                      >
                        {note.id}
                      </button>
                    </td>
                    <td>{note.date}</td>
                    <td>{note.invoiceNo || '—'}</td>
                    <td className="sb-cell-strong">{note.customerName}</td>
                    <td>{note.reason}</td>
                    <td>{note.refundMode}</td>
                    <td>
                      <span className={`sb-badge ${note.restock ? 'sb-badge-green' : 'sb-badge-slate'}`}>
                        {note.restock ? 'Yes' : 'No'}
                      </span>
                    </td>
                    <td className="is-num sb-cell-strong">{formatINR(note.totalAmount)}</td>
                    <td>
                      <span className={STATUS_BADGE[note.status] || 'sb-badge sb-badge-slate'}>
                        {note.status}
                      </span>
                    </td>
                    <td>
                      <div className="sb-row-actions">
                        <button
                          type="button"
                          className="sb-icon-btn"
                          title="View Credit Note"
                          onClick={() => setViewingReturn(note)}
                        >
                          <Eye size={14} />
                        </button>
                        <button
                          type="button"
                          className="sb-icon-btn"
                          title="Download Credit Note"
                          onClick={() => handleDownloadNote(note)}
                        >
                          <Download size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      </div>

      {/* View Credit Note Modal */}
      {viewingReturn && (
        <div className="sb-backdrop" onClick={() => setViewingReturn(null)}>
          <div className="sb-modal" onClick={(e) => e.stopPropagation()}>
            <div className="sb-modal-head">
              <h3 className="sb-modal-title">Credit Note — {viewingReturn.id}</h3>
              <button
                type="button"
                className="sb-icon-btn"
                onClick={() => setViewingReturn(null)}
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>
            <div className="sb-modal-body">
              <div className="sb-inv-meta">
                <div>
                  <h4>Issued By</h4>
                  <div><strong>{companySettings.companyName}</strong></div>
                  <div>{getBranchName(viewingReturn.branchId)}</div>
                  <div>GSTIN: {companySettings.gstNumber}</div>
                </div>
                <div>
                  <h4>Credit To</h4>
                  <div><strong>{viewingReturn.customerName}</strong></div>
                  {viewingReturn.invoiceNo && <div>Against Invoice: {viewingReturn.invoiceNo}</div>}
                  <div>Date: {viewingReturn.date} • {viewingReturn.refundMode}</div>
                </div>
              </div>

              <div className="sb-table-wrap">
                <table className="sb-table">
                  <thead>
                    <tr>
                      <th>Returned Item</th>
                      <th>Qty</th>
                      <th className="is-num">Rate</th>
                      <th className="is-num">GST %</th>
                      <th className="is-num">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(viewingReturn.items || []).map((it, idx) => (
                      <tr key={`${it.productId || idx}-${idx}`}>
                        <td>
                          <div className="sb-cell-strong">{it.name}</div>
                          <div className="sb-cell-sub">HSN: {it.hsnCode || '—'}</div>
                        </td>
                        <td>{it.qty} {it.unit}</td>
                        <td className="is-num">{formatINR(it.rate)}</td>
                        <td className="is-num">{it.gstPct}%</td>
                        <td className="is-num sb-cell-strong">{formatINR(it.totalAmount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {viewingReturn.notes && (
                <div className="sb-cell-sub" style={{ fontSize: '12px' }}>
                  <strong>Notes:</strong> {viewingReturn.notes}
                </div>
              )}

              <div className="sb-summary-box">
                <div className="sb-sum-row">
                  <span>Taxable Value</span>
                  <strong>{formatINR(viewingReturn.subtotal)}</strong>
                </div>
                <div className="sb-sum-row">
                  <span>GST Reversal</span>
                  <strong>{formatINR(viewingReturn.gstAmount)}</strong>
                </div>
                <div className="sb-sum-row sb-sum-total">
                  <span>Total Credit / Refund</span>
                  <strong>{formatINR(viewingReturn.totalAmount)}</strong>
                </div>
              </div>
            </div>
            <div className="sb-modal-foot">
              <button
                type="button"
                className="sb-btn"
                onClick={() => handleDownloadNote(viewingReturn)}
              >
                <Download size={14} />
                <span>Download</span>
              </button>
              <button
                type="button"
                className="sb-btn sb-btn-primary"
                onClick={() => window.print()}
              >
                <Printer size={14} />
                <span>Print</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
