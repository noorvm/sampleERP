import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Search,
  FileText,
  CheckCircle2,
  Clock,
  ArrowRightCircle,
  Eye,
  Trash2,
  Download,
  MessageCircle,
  Printer,
  X,
} from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SalesBillingTabs from '../common/SalesBillingTabs';

const STATUS_BADGE = {
  Draft: 'sb-badge sb-badge-slate',
  Sent: 'sb-badge sb-badge-blue',
  Accepted: 'sb-badge sb-badge-green',
  Converted: 'sb-badge sb-badge-green',
  Expired: 'sb-badge sb-badge-red',
};

function round2(n) {
  return Number((Number(n) || 0).toFixed(2));
}

function defaultValidUntil() {
  const d = new Date();
  d.setDate(d.getDate() + 15);
  return d.toISOString().slice(0, 10);
}

export default function Quotations() {
  const navigate = useNavigate();
  const {
    quotations,
    customers,
    products,
    filterByBranch,
    getBranchName,
    companySettings,
    addQuotation,
    updateQuotationStatus,
  } = useErp();

  const scopedQuotes = useMemo(() => filterByBranch(quotations), [quotations, filterByBranch]);
  const scopedCustomers = useMemo(() => filterByBranch(customers), [customers, filterByBranch]);
  const scopedProducts = useMemo(() => filterByBranch(products), [products, filterByBranch]);

  const [showCreate, setShowCreate] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [viewingQuote, setViewingQuote] = useState(null);
  const [toast, setToast] = useState({ msg: '', type: '' });

  const [customerId, setCustomerId] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerGstin, setCustomerGstin] = useState('');
  const [validUntil, setValidUntil] = useState(defaultValidUntil());
  const [taxMode, setTaxMode] = useState('INTRA');
  const [notes, setNotes] = useState('');
  const [selectedProdId, setSelectedProdId] = useState('');
  const [items, setItems] = useState([]);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast({ msg: '', type: '' }), 3500);
  };

  const kpis = useMemo(() => {
    const openQuotes = scopedQuotes.filter((q) => q.status === 'Draft' || q.status === 'Sent');
    const openValue = openQuotes.reduce((s, q) => s + Number(q.totalAmount || 0), 0);
    const acceptedCount = scopedQuotes.filter(
      (q) => q.status === 'Accepted' || q.status === 'Converted'
    ).length;
    const convertedCount = scopedQuotes.filter((q) => q.status === 'Converted').length;
    return { total: scopedQuotes.length, openValue, acceptedCount, convertedCount };
  }, [scopedQuotes]);

  const filteredQuotes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return scopedQuotes.filter((item) => {
      if (statusFilter !== 'ALL' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        String(item.id).toLowerCase().includes(q) ||
        String(item.customerName || '').toLowerCase().includes(q) ||
        String(item.customerGstin || '').toLowerCase().includes(q)
      );
    });
  }, [scopedQuotes, search, statusFilter]);

  const handleSelectCustomer = (id) => {
    setCustomerId(id);
    const found = customers.find((c) => c.id === id);
    if (!found) return;
    setCustomerName(found.name);
    setCustomerPhone(found.phone || '');
    setCustomerGstin(found.gstin || '');
    setTaxMode(found.state && found.state.toLowerCase() !== 'kerala' ? 'INTER' : 'INTRA');
  };

  const handleAddLine = () => {
    if (!selectedProdId) return;
    const prod = products.find((p) => p.id === selectedProdId);
    if (!prod) return;
    setItems((prev) => {
      const existing = prev.find((it) => it.productId === prod.id);
      if (existing) {
        return prev.map((it) =>
          it.productId === prod.id ? { ...it, qty: it.qty + 1 } : it
        );
      }
      return [
        ...prev,
        {
          productId: prod.id,
          name: prod.name,
          hsnCode: prod.hsnCode || '',
          unit: prod.unit || 'Pcs',
          qty: 1,
          rate: Number(prod.sellPrice || 0),
          discountPct: 0,
          gstPct: Number(prod.gstPct ?? 18),
        },
      ];
    });
    setSelectedProdId('');
  };

  const updateLine = (productId, field, value) => {
    setItems((prev) =>
      prev.map((it) => {
        if (it.productId !== productId) return it;
        const n = Math.max(0, Number(value) || 0);
        return { ...it, [field]: field === 'qty' ? Math.max(1, n) : field === 'discountPct' ? Math.min(100, n) : n };
      })
    );
  };

  const totals = useMemo(() => {
    let subtotal = 0;
    let gstAmount = 0;
    items.forEach((it) => {
      const gross = round2(it.qty * it.rate);
      const taxable = round2(gross * (1 - (it.discountPct || 0) / 100));
      const tax = round2((taxable * (it.gstPct || 0)) / 100);
      subtotal += taxable;
      gstAmount += tax;
    });
    return {
      subtotal: round2(subtotal),
      gstAmount: round2(gstAmount),
      totalAmount: round2(subtotal + gstAmount),
    };
  }, [items]);

  const resetForm = () => {
    setCustomerId('');
    setCustomerName('');
    setCustomerPhone('');
    setCustomerGstin('');
    setValidUntil(defaultValidUntil());
    setTaxMode('INTRA');
    setNotes('');
    setItems([]);
    setSelectedProdId('');
  };

  const handleCreateQuote = (e) => {
    e.preventDefault();
    if (!customerName.trim()) {
      showToast('Enter or select a customer name.', 'error');
      return;
    }
    if (items.length === 0) {
      showToast('Add at least one item to the quotation.', 'error');
      return;
    }

    const q = addQuotation({
      customerId,
      customerName: customerName.trim(),
      customerPhone,
      customerGstin,
      validUntil,
      taxMode,
      items,
      subtotal: totals.subtotal,
      gstAmount: totals.gstAmount,
      totalAmount: totals.totalAmount,
      notes,
      status: 'Draft',
    });

    showToast(`Quotation ${q.id} created.`);
    resetForm();
    setShowCreate(false);
  };

  const handleConvertToBill = (quote) => {
    navigate('/sales/new-bill', { state: { fromQuotation: quote } });
  };

  const handleDownloadQuote = (quote) => {
    const lines = [
      companySettings.companyName,
      companySettings.registeredAddress,
      `GSTIN: ${companySettings.gstNumber}`,
      '--------------------------------------------------',
      `QUOTATION / ESTIMATE: ${quote.id}`,
      `DATE: ${quote.date}     VALID UNTIL: ${quote.validUntil}`,
      `STORE: ${getBranchName(quote.branchId)}`,
      `CUSTOMER: ${quote.customerName}`,
      quote.customerPhone ? `PHONE: ${quote.customerPhone}` : '',
      quote.customerGstin ? `GSTIN: ${quote.customerGstin}` : '',
      `STATUS: ${quote.status}`,
      '--------------------------------------------------',
      ...(quote.items || []).map((it) => {
        const lineTaxable = it.qty * it.rate * (1 - (it.discountPct || 0) / 100);
        const lineTotal = lineTaxable * (1 + (it.gstPct || 0) / 100);
        return `${it.name} | ${it.qty} ${it.unit} x Rs.${Number(it.rate).toFixed(2)} | Disc ${it.discountPct || 0}% | GST ${it.gstPct || 0}% = Rs.${lineTotal.toFixed(2)}`;
      }),
      '--------------------------------------------------',
      `Subtotal: Rs.${Number(quote.subtotal || 0).toFixed(2)}`,
      `GST: Rs.${Number(quote.gstAmount || 0).toFixed(2)}`,
      `Estimated Total: Rs.${Number(quote.totalAmount || 0).toFixed(2)}`,
    ].filter(Boolean);

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${quote.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="sb-page">
      <SalesBillingTabs />
      <div className="sb-header">
        <div>
          <p className="sb-subtitle">
            Prepare GST estimates for customers, track quote status, and convert accepted quotes directly into bills.
          </p>
        </div>
        <div className="sb-header-actions">
          <button
            type="button"
            className="sb-btn sb-btn-primary"
            onClick={() => setShowCreate((v) => !v)}
          >
            <Plus size={15} />
            <span>{showCreate ? 'Close Quote Form' : 'New Quotation'}</span>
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
      <div className="sb-kpis">
        <div className="sb-kpi-card">
          <div>
            <div className="sb-kpi-label">Total Quotations</div>
            <div className="sb-kpi-val">{kpis.total}</div>
            <div className="sb-kpi-sub">All active &amp; closed quotes</div>
          </div>
          <div className="sb-kpi-icon"><FileText size={18} /></div>
        </div>
        <div className="sb-kpi-card">
          <div>
            <div className="sb-kpi-label">Open Pipeline Value</div>
            <div className="sb-kpi-val">{formatINR(kpis.openValue)}</div>
            <div className="sb-kpi-sub">Draft &amp; sent quotes</div>
          </div>
          <div className="sb-kpi-icon"><Clock size={18} /></div>
        </div>
        <div className="sb-kpi-card">
          <div>
            <div className="sb-kpi-label">Accepted</div>
            <div className="sb-kpi-val">{kpis.acceptedCount}</div>
            <div className="sb-kpi-sub">Ready or converted</div>
          </div>
          <div className="sb-kpi-icon"><CheckCircle2 size={18} /></div>
        </div>
        <div className="sb-kpi-card">
          <div>
            <div className="sb-kpi-label">Converted to Bills</div>
            <div className="sb-kpi-val">{kpis.convertedCount}</div>
            <div className="sb-kpi-sub">Billed as invoices</div>
          </div>
          <div className="sb-kpi-icon"><ArrowRightCircle size={18} /></div>
        </div>
      </div>

      {/* Create Quotation Form */}
      {showCreate && (
        <form className="sb-card" onSubmit={handleCreateQuote}>
          <div className="sb-card-head">
            <h2 className="sb-card-title">Create New Quotation / Estimate</h2>
          </div>

          <div className="sb-form-grid-3">
            <div>
              <label className="sb-label">Select Customer (CRM)</label>
              <select
                className="sb-select"
                value={customerId}
                onChange={(e) => handleSelectCustomer(e.target.value)}
              >
                <option value="">-- Custom / Select CRM Customer --</option>
                {scopedCustomers.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="sb-label">Customer Name *</label>
              <input
                type="text"
                className="sb-input"
                placeholder="Customer / Company Name"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="sb-label">Valid Until *</label>
              <input
                type="date"
                className="sb-input"
                value={validUntil}
                onChange={(e) => setValidUntil(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="sb-form-grid-3">
            <div>
              <label className="sb-label">Phone</label>
              <input
                type="text"
                className="sb-input"
                placeholder="+91 ..."
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
              />
            </div>
            <div>
              <label className="sb-label">GSTIN (Optional)</label>
              <input
                type="text"
                className="sb-input"
                placeholder="32AABCK..."
                value={customerGstin}
                onChange={(e) => setCustomerGstin(e.target.value.toUpperCase())}
              />
            </div>
            <div>
              <label className="sb-label">Tax Mode</label>
              <select
                className="sb-select"
                value={taxMode}
                onChange={(e) => setTaxMode(e.target.value)}
              >
                <option value="INTRA">Intra-state (CGST + SGST)</option>
                <option value="INTER">Inter-state (IGST)</option>
              </select>
            </div>
          </div>

          {/* Product adder */}
          <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
            <div style={{ flex: '1 1 280px' }}>
              <label className="sb-label">Add Product Line Item</label>
              <select
                className="sb-select"
                value={selectedProdId}
                onChange={(e) => setSelectedProdId(e.target.value)}
              >
                <option value="">-- Choose Product from Inventory --</option>
                {scopedProducts.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.id} • {p.name} — {formatINR(p.sellPrice)} (GST {p.gstPct}%)
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              className="sb-btn"
              onClick={handleAddLine}
              disabled={!selectedProdId}
            >
              <Plus size={14} />
              <span>Add Item</span>
            </button>
          </div>

          {items.length > 0 && (
            <div className="sb-table-wrap">
              <table className="sb-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th style={{ width: '84px' }}>Qty</th>
                    <th style={{ width: '110px' }}>Rate (₹)</th>
                    <th style={{ width: '84px' }}>Disc %</th>
                    <th style={{ width: '84px' }}>GST %</th>
                    <th className="is-num">Line Total</th>
                    <th style={{ width: '40px' }} />
                  </tr>
                </thead>
                <tbody>
                  {items.map((it) => {
                    const lineTaxable = it.qty * it.rate * (1 - (it.discountPct || 0) / 100);
                    const lineTotal = lineTaxable * (1 + (it.gstPct || 0) / 100);
                    return (
                      <tr key={it.productId}>
                        <td>
                          <div className="sb-cell-strong">{it.name}</div>
                          <div className="sb-cell-sub">HSN: {it.hsnCode || '—'}</div>
                        </td>
                        <td>
                          <input
                            type="number"
                            min="1"
                            className="sb-input sb-input-sm"
                            value={it.qty}
                            onChange={(e) => updateLine(it.productId, 'qty', e.target.value)}
                          />
                        </td>
                        <td>
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            className="sb-input sb-input-sm"
                            value={it.rate}
                            onChange={(e) => updateLine(it.productId, 'rate', e.target.value)}
                          />
                        </td>
                        <td>
                          <input
                            type="number"
                            min="0"
                            max="100"
                            className="sb-input sb-input-sm"
                            value={it.discountPct}
                            onChange={(e) => updateLine(it.productId, 'discountPct', e.target.value)}
                          />
                        </td>
                        <td>
                          <select
                            className="sb-select sb-input-sm"
                            value={it.gstPct}
                            onChange={(e) => updateLine(it.productId, 'gstPct', e.target.value)}
                          >
                            <option value="0">0%</option>
                            <option value="5">5%</option>
                            <option value="12">12%</option>
                            <option value="18">18%</option>
                            <option value="28">28%</option>
                          </select>
                        </td>
                        <td className="is-num sb-cell-strong">{formatINR(lineTotal)}</td>
                        <td>
                          <button
                            type="button"
                            className="sb-icon-btn is-danger"
                            onClick={() => setItems((prev) => prev.filter((x) => x.productId !== it.productId))}
                          >
                            <Trash2 size={13} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          <div>
            <label className="sb-label">Terms / Notes</label>
            <textarea
              className="sb-textarea"
              placeholder="Delivery timeline, warranty terms, payment conditions..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div className="sb-summary-box" style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', gap: '18px', flexWrap: 'wrap', fontSize: '12.5px' }}>
              <span>Taxable: <strong>{formatINR(totals.subtotal)}</strong></span>
              <span>GST: <strong>{formatINR(totals.gstAmount)}</strong></span>
              <span style={{ color: '#1d64b8', fontWeight: 700, fontSize: '14px' }}>
                Estimate Total: {formatINR(totals.totalAmount)}
              </span>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button type="button" className="sb-btn" onClick={() => setShowCreate(false)}>
                Cancel
              </button>
              <button type="submit" className="sb-btn sb-btn-primary">
                Save Quotation
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Quotations Table */}
      <div className="sb-card sb-card-flush">
        <div className="sb-toolbar">
          <div className="sb-search-wrap">
            <Search size={15} className="sb-search-icon" />
            <input
              type="text"
              className="sb-search-input"
              placeholder="Search Quote #, Customer, or GSTIN..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="sb-filters">
            <select
              className="sb-select sb-select-inline"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">All Statuses</option>
              <option value="Draft">Draft</option>
              <option value="Sent">Sent</option>
              <option value="Accepted">Accepted</option>
              <option value="Converted">Converted</option>
              <option value="Expired">Expired</option>
            </select>
          </div>
        </div>

        <div className="sb-table-wrap">
          <table className="sb-table">
            <thead>
              <tr>
                <th>Quote No</th>
                <th>Date</th>
                <th>Valid Until</th>
                <th>Customer</th>
                <th>Items</th>
                <th className="is-num">Total</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredQuotes.length === 0 ? (
                <tr>
                  <td colSpan={8} className="sb-empty">
                    No quotations match the current filter.
                  </td>
                </tr>
              ) : (
                filteredQuotes.map((q) => (
                  <tr key={q.id}>
                    <td>
                      <button
                        type="button"
                        className="sb-cell-link"
                        onClick={() => setViewingQuote(q)}
                      >
                        {q.id}
                      </button>
                      {q.convertedInvoiceNo && (
                        <div className="sb-cell-sub">→ {q.convertedInvoiceNo}</div>
                      )}
                    </td>
                    <td>{q.date}</td>
                    <td>{q.validUntil}</td>
                    <td>
                      <div className="sb-cell-strong">{q.customerName}</div>
                      {q.customerGstin && (
                        <div className="sb-cell-sub">GSTIN: {q.customerGstin}</div>
                      )}
                    </td>
                    <td>{(q.items || []).length} line{(q.items || []).length === 1 ? '' : 's'}</td>
                    <td className="is-num sb-cell-strong">{formatINR(q.totalAmount)}</td>
                    <td>
                      <span className={STATUS_BADGE[q.status] || 'sb-badge sb-badge-slate'}>
                        {q.status}
                      </span>
                    </td>
                    <td>
                      <div className="sb-row-actions">
                        <button
                          type="button"
                          className="sb-icon-btn"
                          title="View Quotation"
                          onClick={() => setViewingQuote(q)}
                        >
                          <Eye size={14} />
                        </button>
                        <button
                          type="button"
                          className="sb-icon-btn"
                          title="Download"
                          onClick={() => handleDownloadQuote(q)}
                        >
                          <Download size={14} />
                        </button>
                        <button
                          type="button"
                          className="sb-icon-btn"
                          title="Send via WhatsApp"
                          style={{ color: '#008069' }}
                          onClick={() =>
                            navigate('/whatsapp', {
                              state: {
                                shareType: 'quotation',
                                refId: q.id,
                                customerName: q.customerName,
                                phone: q.customerPhone || '',
                              },
                            })
                          }
                        >
                          <MessageCircle size={14} />
                        </button>
                        {q.status !== 'Converted' && (
                          <button
                            type="button"
                            className="sb-btn sb-btn-sm sb-btn-primary"
                            onClick={() => handleConvertToBill(q)}
                          >
                            Convert
                          </button>
                        )}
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

      {/* View Quotation Modal */}
      {viewingQuote && (
        <div className="sb-backdrop" onClick={() => setViewingQuote(null)}>
          <div className="sb-modal" onClick={(e) => e.stopPropagation()}>
            <div className="sb-modal-head">
              <h3 className="sb-modal-title">Quotation — {viewingQuote.id}</h3>
              <button
                type="button"
                className="sb-icon-btn"
                onClick={() => setViewingQuote(null)}
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>
            <div className="sb-modal-body">
              <div className="sb-inv-meta">
                <div>
                  <h4>Quoted By</h4>
                  <div><strong>{companySettings.companyName}</strong></div>
                  <div>{getBranchName(viewingQuote.branchId)}</div>
                  <div>GSTIN: {companySettings.gstNumber}</div>
                </div>
                <div>
                  <h4>Quoted For</h4>
                  <div><strong>{viewingQuote.customerName}</strong></div>
                  {viewingQuote.customerPhone && <div>{viewingQuote.customerPhone}</div>}
                  {viewingQuote.customerGstin && <div>GSTIN: {viewingQuote.customerGstin}</div>}
                  <div>Valid Until: {viewingQuote.validUntil} • {viewingQuote.status}</div>
                </div>
              </div>

              <div className="sb-table-wrap">
                <table className="sb-table">
                  <thead>
                    <tr>
                      <th>Item</th>
                      <th>Qty</th>
                      <th className="is-num">Rate</th>
                      <th className="is-num">Disc %</th>
                      <th className="is-num">GST %</th>
                      <th className="is-num">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(viewingQuote.items || []).map((it, idx) => {
                      const lineTaxable = it.qty * it.rate * (1 - (it.discountPct || 0) / 100);
                      const lineTotal = lineTaxable * (1 + (it.gstPct || 0) / 100);
                      return (
                        <tr key={`${it.productId || idx}-${idx}`}>
                          <td>
                            <div className="sb-cell-strong">{it.name}</div>
                            <div className="sb-cell-sub">HSN: {it.hsnCode || '—'}</div>
                          </td>
                          <td>{it.qty} {it.unit}</td>
                          <td className="is-num">{formatINR(it.rate)}</td>
                          <td className="is-num">{it.discountPct || 0}%</td>
                          <td className="is-num">{it.gstPct || 0}%</td>
                          <td className="is-num sb-cell-strong">{formatINR(lineTotal)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {viewingQuote.notes && (
                <div className="sb-cell-sub" style={{ fontSize: '12px' }}>
                  <strong>Notes:</strong> {viewingQuote.notes}
                </div>
              )}

              <div className="sb-summary-box">
                <div className="sb-sum-row">
                  <span>Taxable Subtotal</span>
                  <strong>{formatINR(viewingQuote.subtotal)}</strong>
                </div>
                <div className="sb-sum-row">
                  <span>Total GST</span>
                  <strong>{formatINR(viewingQuote.gstAmount)}</strong>
                </div>
                <div className="sb-sum-row sb-sum-total">
                  <span>Estimated Total</span>
                  <strong>{formatINR(viewingQuote.totalAmount)}</strong>
                </div>
              </div>
            </div>
            <div className="sb-modal-foot">
              {viewingQuote.status === 'Draft' && (
                <button
                  type="button"
                  className="sb-btn"
                  onClick={() => {
                    updateQuotationStatus(viewingQuote.id, 'Sent');
                    setViewingQuote({ ...viewingQuote, status: 'Sent' });
                    showToast(`${viewingQuote.id} marked as Sent.`);
                  }}
                >
                  Mark Sent
                </button>
              )}
              {(viewingQuote.status === 'Draft' || viewingQuote.status === 'Sent') && (
                <button
                  type="button"
                  className="sb-btn sb-btn-success"
                  onClick={() => {
                    updateQuotationStatus(viewingQuote.id, 'Accepted');
                    setViewingQuote({ ...viewingQuote, status: 'Accepted' });
                    showToast(`${viewingQuote.id} marked as Accepted.`);
                  }}
                >
                  Mark Accepted
                </button>
              )}
              <button
                type="button"
                className="sb-btn"
                onClick={() => handleDownloadQuote(viewingQuote)}
              >
                <Download size={14} />
                <span>Download</span>
              </button>
              <button
                type="button"
                className="sb-btn"
                onClick={() => window.print()}
              >
                <Printer size={14} />
                <span>Print</span>
              </button>
              {viewingQuote.status !== 'Converted' && (
                <button
                  type="button"
                  className="sb-btn sb-btn-primary"
                  onClick={() => handleConvertToBill(viewingQuote)}
                >
                  <ArrowRightCircle size={14} />
                  <span>Convert to Bill</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
