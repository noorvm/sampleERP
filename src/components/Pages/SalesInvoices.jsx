import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Search,
  Receipt,
  CheckCircle2,
  Clock,
  IndianRupee,
  Eye,
  Download,
  MessageCircle,
  Printer,
  RotateCcw,
  Wallet,
  X,
} from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SalesBillingTabs from '../common/SalesBillingTabs';

const STATUS_BADGE = {
  Paid: 'sb-badge sb-badge-green',
  Partial: 'sb-badge sb-badge-amber',
  Unpaid: 'sb-badge sb-badge-red',
};

function getPaidAmount(bill) {
  const total = Number(bill.totalAmount || 0);
  if (bill.paidAmount !== undefined && bill.paidAmount !== null) {
    return Number(bill.paidAmount);
  }
  return String(bill.status).toLowerCase() === 'paid' ? total : 0;
}

export default function SalesInvoices() {
  const navigate = useNavigate();
  const {
    salesBills,
    filterByBranch,
    getBranchName,
    companySettings,
    recordInvoicePayment,
  } = useErp();

  const scopedBills = useMemo(() => filterByBranch(salesBills), [salesBills, filterByBranch]);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [viewingBill, setViewingBill] = useState(null);
  const [payingBill, setPayingBill] = useState(null);
  const [payForm, setPayForm] = useState({ amount: '', paymentMethod: 'UPI', notes: '' });
  const [toast, setToast] = useState({ msg: '', type: '' });

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast({ msg: '', type: '' }), 3500);
  };

  const kpis = useMemo(() => {
    const totalBilled = scopedBills.reduce((s, b) => s + Number(b.totalAmount || 0), 0);
    const totalCollected = scopedBills.reduce((s, b) => s + getPaidAmount(b), 0);
    const pending = Math.max(0, totalBilled - totalCollected);
    const unpaidCount = scopedBills.filter((b) => b.status !== 'Paid').length;
    return { count: scopedBills.length, totalBilled, totalCollected, pending, unpaidCount };
  }, [scopedBills]);

  const filteredBills = useMemo(() => {
    const q = search.trim().toLowerCase();
    return scopedBills.filter((b) => {
      const bType = b.billType || (Number(b.gstAmount || 0) > 0 ? 'GST' : 'Retail');
      if (statusFilter !== 'ALL' && b.status !== statusFilter) return false;
      if (typeFilter !== 'ALL' && bType !== typeFilter) return false;
      if (!q) return true;
      return (
        String(b.id).toLowerCase().includes(q) ||
        String(b.customerName || '').toLowerCase().includes(q) ||
        String(b.customerGstin || '').toLowerCase().includes(q) ||
        String(b.paymentMethod || '').toLowerCase().includes(q)
      );
    });
  }, [scopedBills, search, statusFilter, typeFilter]);

  const openPayModal = (bill) => {
    const due = Math.max(0, Number(bill.totalAmount || 0) - getPaidAmount(bill));
    setPayingBill(bill);
    setPayForm({ amount: due.toFixed(2), paymentMethod: 'UPI', notes: '' });
  };

  const handleRecordPayment = (e) => {
    e.preventDefault();
    if (!payingBill) return;
    const amt = Number(payForm.amount);
    if (!Number.isFinite(amt) || amt <= 0) {
      showToast('Enter a valid payment amount.', 'error');
      return;
    }
    const res = recordInvoicePayment({
      invoiceId: payingBill.id,
      amount: amt,
      paymentMethod: payForm.paymentMethod,
      notes: payForm.notes,
    });
    if (res) {
      showToast(`Recorded ${formatINR(res.amount)} against ${payingBill.id} (${res.status}).`);
      setPayingBill(null);
    }
  };

  const handleDownloadInvoice = (bill) => {
    const paid = getPaidAmount(bill);
    const due = Math.max(0, Number(bill.totalAmount || 0) - paid);
    const lines = [
      companySettings.companyName,
      companySettings.registeredAddress,
      `GSTIN: ${companySettings.gstNumber}`,
      '--------------------------------------------------',
      `INVOICE: ${bill.id}`,
      `DATE: ${bill.date}     STORE: ${getBranchName(bill.branchId)}`,
      `CUSTOMER: ${bill.customerName}`,
      bill.customerGstin ? `GSTIN: ${bill.customerGstin}` : '',
      `PAYMENT MODE: ${bill.paymentMethod}   STATUS: ${bill.status}`,
      '--------------------------------------------------',
      ...(Array.isArray(bill.items) && bill.items.length > 0
        ? bill.items.map(
            (it) =>
              `${it.name} | ${it.qty} ${it.unit} x Rs.${Number(it.rate).toFixed(2)} | GST ${it.effGstPct ?? it.gstPct}% = Rs.${Number(it.totalAmount).toFixed(2)}`
          )
        : ['Consolidated invoice line (created prior to item-level billing)']),
      '--------------------------------------------------',
      `Subtotal: Rs.${Number(bill.subtotal || 0).toFixed(2)}`,
      Number(bill.igstAmount || 0) > 0
        ? `IGST: Rs.${Number(bill.igstAmount).toFixed(2)}`
        : `CGST: Rs.${Number(bill.cgstAmount || 0).toFixed(2)} | SGST: Rs.${Number(bill.sgstAmount || 0).toFixed(2)}`,
      `Total Amount: Rs.${Number(bill.totalAmount || 0).toFixed(2)}`,
      `Paid: Rs.${paid.toFixed(2)}   Balance Due: Rs.${due.toFixed(2)}`,
    ].filter(Boolean);

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${bill.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="sb-page">
      <SalesBillingTabs />
      <div className="sb-header">
        <div>
          <p className="sb-subtitle">
            View billing history, download or print invoices, collect pending payments, and initiate returns.
          </p>
        </div>
        <div className="sb-header-actions">
          <button
            type="button"
            className="sb-btn sb-btn-primary"
            onClick={() => navigate('/sales/new-bill')}
          >
            <Plus size={15} />
            <span>New Bill</span>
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
            <div className="sb-kpi-label">Total Invoices</div>
            <div className="sb-kpi-val">{kpis.count}</div>
            <div className="sb-kpi-sub">{kpis.unpaidCount} pending settlement</div>
          </div>
          <div className="sb-kpi-icon"><Receipt size={18} /></div>
        </div>
        <div className="sb-kpi-card">
          <div>
            <div className="sb-kpi-label">Total Billed</div>
            <div className="sb-kpi-val">{formatINR(kpis.totalBilled)}</div>
            <div className="sb-kpi-sub">Incl. applicable GST</div>
          </div>
          <div className="sb-kpi-icon"><IndianRupee size={18} /></div>
        </div>
        <div className="sb-kpi-card">
          <div>
            <div className="sb-kpi-label">Amount Collected</div>
            <div className="sb-kpi-val">{formatINR(kpis.totalCollected)}</div>
            <div className="sb-kpi-sub">Cash, UPI, Card &amp; Bank</div>
          </div>
          <div className="sb-kpi-icon"><CheckCircle2 size={18} /></div>
        </div>
        <div className="sb-kpi-card">
          <div>
            <div className="sb-kpi-label">Pending Balance</div>
            <div className="sb-kpi-val">{formatINR(kpis.pending)}</div>
            <div className="sb-kpi-sub">Unpaid &amp; partial bills</div>
          </div>
          <div className="sb-kpi-icon"><Clock size={18} /></div>
        </div>
      </div>

      {/* Table Card */}
      <div className="sb-card sb-card-flush">
        <div className="sb-toolbar">
          <div className="sb-search-wrap">
            <Search size={15} className="sb-search-icon" />
            <input
              type="text"
              className="sb-search-input"
              placeholder="Search Invoice #, Customer, GSTIN, or Payment Mode..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="sb-filters">
            <select
              className="sb-select sb-select-inline"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="ALL">All Types</option>
              <option value="GST">GST Invoices</option>
              <option value="Retail">Retail Bills</option>
            </select>
            <select
              className="sb-select sb-select-inline"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">All Statuses</option>
              <option value="Paid">Paid</option>
              <option value="Partial">Partial</option>
              <option value="Unpaid">Unpaid</option>
            </select>
          </div>
        </div>

        <div className="sb-table-wrap">
          <table className="sb-table">
            <thead>
              <tr>
                <th>Invoice No</th>
                <th>Date</th>
                <th>Customer</th>
                <th>Type</th>
                <th>Payment</th>
                <th className="is-num">Taxable</th>
                <th className="is-num">GST</th>
                <th className="is-num">Total</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredBills.length === 0 ? (
                <tr>
                  <td colSpan={10} className="sb-empty">
                    No sales invoices match the current filter.
                  </td>
                </tr>
              ) : (
                filteredBills.map((bill) => {
                  const bType = bill.billType || (Number(bill.gstAmount || 0) > 0 ? 'GST' : 'Retail');
                  const due = Math.max(0, Number(bill.totalAmount || 0) - getPaidAmount(bill));
                  return (
                    <tr key={bill.id}>
                      <td>
                        <button
                          type="button"
                          className="sb-cell-link"
                          onClick={() => setViewingBill(bill)}
                        >
                          {bill.id}
                        </button>
                      </td>
                      <td>{bill.date}</td>
                      <td>
                        <div className="sb-cell-strong">{bill.customerName}</div>
                        {bill.customerGstin && (
                          <div className="sb-cell-sub">GSTIN: {bill.customerGstin}</div>
                        )}
                      </td>
                      <td>
                        <span className={`sb-badge ${bType === 'GST' ? 'sb-badge-blue' : 'sb-badge-slate'}`}>
                          {bType}
                        </span>
                      </td>
                      <td>
                        <div>{bill.paymentMethod}</div>
                        {due > 0 && (
                          <div className="sb-cell-sub" style={{ color: '#b45309' }}>
                            Due: {formatINR(due)}
                          </div>
                        )}
                      </td>
                      <td className="is-num">{formatINR(bill.subtotal)}</td>
                      <td className="is-num">{formatINR(bill.gstAmount)}</td>
                      <td className="is-num sb-cell-strong">{formatINR(bill.totalAmount)}</td>
                      <td>
                        <span className={STATUS_BADGE[bill.status] || 'sb-badge sb-badge-slate'}>
                          {bill.status}
                        </span>
                      </td>
                      <td>
                        <div className="sb-row-actions">
                          <button
                            type="button"
                            className="sb-icon-btn"
                            title="View Invoice"
                            onClick={() => setViewingBill(bill)}
                          >
                            <Eye size={14} />
                          </button>
                          <button
                            type="button"
                            className="sb-icon-btn"
                            title="Download Invoice"
                            onClick={() => handleDownloadInvoice(bill)}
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
                                  shareType: 'invoice',
                                  refId: bill.id,
                                  customerName: bill.customerName,
                                  phone: bill.customerPhone || '',
                                },
                              })
                            }
                          >
                            <MessageCircle size={14} />
                          </button>
                          {bill.status !== 'Paid' && (
                            <button
                              type="button"
                              className="sb-icon-btn"
                              title="Record Payment"
                              onClick={() => openPayModal(bill)}
                            >
                              <Wallet size={14} />
                            </button>
                          )}
                          <button
                            type="button"
                            className="sb-icon-btn"
                            title="Create Return / Credit Note"
                            onClick={() =>
                              navigate('/sales/returns', { state: { fromInvoice: bill } })
                            }
                          >
                            <RotateCcw size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
      </div>

      {/* View Invoice Modal */}
      {viewingBill && (
        <div className="sb-backdrop" onClick={() => setViewingBill(null)}>
          <div className="sb-modal" onClick={(e) => e.stopPropagation()}>
            <div className="sb-modal-head">
              <h3 className="sb-modal-title">Invoice {viewingBill.id}</h3>
              <button
                type="button"
                className="sb-icon-btn"
                onClick={() => setViewingBill(null)}
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>
            <div className="sb-modal-body">
              <div className="sb-inv-meta">
                <div>
                  <h4>Billed From</h4>
                  <div><strong>{companySettings.companyName}</strong></div>
                  <div>{getBranchName(viewingBill.branchId)}</div>
                  <div>GSTIN: {companySettings.gstNumber}</div>
                </div>
                <div>
                  <h4>Billed To</h4>
                  <div><strong>{viewingBill.customerName}</strong></div>
                  {viewingBill.customerPhone && <div>{viewingBill.customerPhone}</div>}
                  {viewingBill.customerGstin && <div>GSTIN: {viewingBill.customerGstin}</div>}
                  <div>Date: {viewingBill.date} • {viewingBill.paymentMethod}</div>
                </div>
              </div>

              {Array.isArray(viewingBill.items) && viewingBill.items.length > 0 ? (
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
                      {viewingBill.items.map((it, idx) => (
                        <tr key={`${it.productId || idx}-${idx}`}>
                          <td>
                            <div className="sb-cell-strong">{it.name}</div>
                            <div className="sb-cell-sub">HSN: {it.hsnCode || '—'}</div>
                          </td>
                          <td>{it.qty} {it.unit}</td>
                          <td className="is-num">{formatINR(it.rate)}</td>
                          <td className="is-num">{it.discountPct || 0}%</td>
                          <td className="is-num">{it.effGstPct ?? it.gstPct ?? 0}%</td>
                          <td className="is-num sb-cell-strong">{formatINR(it.totalAmount)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="sb-empty" style={{ border: '1px dashed #cbd5e1', borderRadius: '8px' }}>
                  Summary invoice record (detailed line items were not stored on this legacy bill).
                </div>
              )}

              <div className="sb-summary-box">
                <div className="sb-sum-row">
                  <span>Taxable Subtotal</span>
                  <strong>{formatINR(viewingBill.subtotal)}</strong>
                </div>
                {Number(viewingBill.igstAmount || 0) > 0 ? (
                  <div className="sb-sum-row">
                    <span>IGST</span>
                    <strong>{formatINR(viewingBill.igstAmount)}</strong>
                  </div>
                ) : (
                  <>
                    <div className="sb-sum-row">
                      <span>CGST</span>
                      <strong>{formatINR(viewingBill.cgstAmount)}</strong>
                    </div>
                    <div className="sb-sum-row">
                      <span>SGST</span>
                      <strong>{formatINR(viewingBill.sgstAmount)}</strong>
                    </div>
                  </>
                )}
                <div className="sb-sum-row sb-sum-total">
                  <span>Total Amount</span>
                  <strong>{formatINR(viewingBill.totalAmount)}</strong>
                </div>
                <div className="sb-sum-row">
                  <span>Paid Amount</span>
                  <strong>{formatINR(getPaidAmount(viewingBill))} ({viewingBill.status})</strong>
                </div>
              </div>
            </div>
            <div className="sb-modal-foot">
              <button
                type="button"
                className="sb-btn"
                onClick={() => handleDownloadInvoice(viewingBill)}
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
              <button
                type="button"
                className="sb-btn sb-btn-primary"
                onClick={() => {
                  const bill = viewingBill;
                  setViewingBill(null);
                  navigate('/sales/returns', { state: { fromInvoice: bill } });
                }}
              >
                <RotateCcw size={14} />
                <span>Sales Return</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Record Payment Modal */}
      {payingBill && (
        <div className="sb-backdrop" onClick={() => setPayingBill(null)}>
          <form
            className="sb-modal sb-modal-sm"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleRecordPayment}
          >
            <div className="sb-modal-head">
              <h3 className="sb-modal-title">Record Payment — {payingBill.id}</h3>
              <button
                type="button"
                className="sb-icon-btn"
                onClick={() => setPayingBill(null)}
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>
            <div className="sb-modal-body">
              <div className="sb-summary-box">
                <div className="sb-sum-row">
                  <span>Customer</span>
                  <strong>{payingBill.customerName}</strong>
                </div>
                <div className="sb-sum-row">
                  <span>Invoice Total</span>
                  <strong>{formatINR(payingBill.totalAmount)}</strong>
                </div>
                <div className="sb-sum-row sb-sum-due">
                  <span>Balance Due</span>
                  <span>
                    {formatINR(
                      Math.max(0, Number(payingBill.totalAmount || 0) - getPaidAmount(payingBill))
                    )}
                  </span>
                </div>
              </div>
              <div>
                <label className="sb-label">Amount Received (₹) *</label>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  className="sb-input"
                  value={payForm.amount}
                  onChange={(e) => setPayForm({ ...payForm, amount: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="sb-label">Payment Mode</label>
                <select
                  className="sb-select"
                  value={payForm.paymentMethod}
                  onChange={(e) => setPayForm({ ...payForm, paymentMethod: e.target.value })}
                >
                  <option value="UPI">UPI</option>
                  <option value="Cash">Cash</option>
                  <option value="Card">Card</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                </select>
              </div>
              <div>
                <label className="sb-label">Reference / Notes</label>
                <input
                  type="text"
                  className="sb-input"
                  placeholder="UTR / Receipt reference"
                  value={payForm.notes}
                  onChange={(e) => setPayForm({ ...payForm, notes: e.target.value })}
                />
              </div>
            </div>
            <div className="sb-modal-foot">
              <button
                type="button"
                className="sb-btn"
                onClick={() => setPayingBill(null)}
              >
                Cancel
              </button>
              <button type="submit" className="sb-btn sb-btn-primary">
                Save Payment
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
