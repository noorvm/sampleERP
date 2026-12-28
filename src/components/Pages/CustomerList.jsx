import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  CreditCard,
  Eye,
  FileText,
  Pencil,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import { sortByPaymentStatus } from '../../utils/statusSort';
import StatusBadge from '../common/StatusBadge';

const fmtINR = (val) =>
  `₹${Number(val || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const PAYMENT_OPTIONS = ['GPay', 'Cash', 'Opening Balance', 'Cheque'];

const canPayBill = (status) => {
  const s = String(status || '').toLowerCase();
  return s === 'unpaid' || s === 'partial';
};

const getBillDueAmount = (bill) => {
  if (!bill) return 0;
  const total = Number(bill.totalAmount || 0);
  const paid = Number(
    bill.paidAmount ??
      (String(bill.status || '').toLowerCase() === 'paid' ? total : 0)
  );
  return Math.max(0, Number((total - paid).toFixed(2)));
};

export default function CustomerList() {
  const navigate = useNavigate();
  const {
    customers,
    salesBills,
    branches,
    updateCustomer,
    recordCustomerBillPayment,
  } = useErp();

  const [selectedCustomerId, setSelectedCustomerId] = useState(null);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [payingBill, setPayingBill] = useState(null);
  const [payForm, setPayForm] = useState({
    paymentMethod: 'GPay',
    amount: '',
    transactionId: '',
    paymentDate: new Date().toISOString().slice(0, 10),
    notes: '',
  });
  const [payError, setPayError] = useState('');
  const [payToast, setPayToast] = useState('');

  // Filters in Directory view
  const [directorySearch, setDirectorySearch] = useState('');
  const [segmentFilter, setSegmentFilter] = useState('ALL');

  // Filters inside Customer Detail view
  const [billSearch, setBillSearch] = useState('');
  const [billStatusFilter, setBillStatusFilter] = useState('ALL');
  const [dateFilter, setDateFilter] = useState('');

  const scopedCustomers = customers;

  const filteredDirectory = useMemo(() => {
    const q = directorySearch.trim().toLowerCase();
    return scopedCustomers.filter((c) => {
      const matchesSeg = segmentFilter === 'ALL' || c.customerType === segmentFilter;
      if (!matchesSeg) return false;
      if (!q) return true;
      return (
        (c.name || '').toLowerCase().includes(q) ||
        (c.contactPerson || '').toLowerCase().includes(q) ||
        (c.phone || '').toLowerCase().includes(q) ||
        (c.city || '').toLowerCase().includes(q) ||
        (c.gstin || '').toLowerCase().includes(q)
      );
    });
  }, [scopedCustomers, directorySearch, segmentFilter]);

  const selectedCustomer = useMemo(
    () => customers.find((c) => c.id === selectedCustomerId) || null,
    [customers, selectedCustomerId]
  );

  // Build customer's sales bills / purchased items list, always sorted with Unpaid first
  const customerBills = useMemo(() => {
    if (!selectedCustomer) return [];

    const historyItems = Array.isArray(selectedCustomer.salesHistory)
      ? selectedCustomer.salesHistory
      : [];

    const seenRefs = new Set(historyItems.map((item) => item.refId));

    const matchingSalesBills = salesBills
      .filter(
        (b) =>
          (b.customerName || '').toLowerCase() ===
            (selectedCustomer.name || '').toLowerCase() &&
          !seenRefs.has(b.id)
      )
      .map((b) => ({
        date: b.date,
        refId: b.id,
        productName: `Sales Invoice ${b.id}`,
        brandModel: b.paymentMethod || 'Counter Sale',
        hsn: '—',
        qty: 1,
        unit: 'Bill',
        rate: b.subtotal,
        gstPct:
          b.subtotal > 0 ? Math.round((b.gstAmount / b.subtotal) * 100) : 18,
        taxAmount: b.gstAmount,
        totalAmount: b.totalAmount,
        paidAmount: b.paidAmount,
        transactionId: b.transactionId,
        paymentMethod: b.paymentMethod || 'Cash',
        status: b.status || 'Paid',
      }));

    return sortByPaymentStatus([...historyItems, ...matchingSalesBills]);
  }, [selectedCustomer, salesBills]);

  const filteredBills = useMemo(() => {
    const q = billSearch.trim().toLowerCase();
    const list = customerBills.filter((item) => {
      const matchesText =
        !q ||
        (item.productName || '').toLowerCase().includes(q) ||
        (item.refId || '').toLowerCase().includes(q) ||
        (item.brandModel || '').toLowerCase().includes(q) ||
        (item.hsn || '').toLowerCase().includes(q);
      const matchesStatus =
        billStatusFilter === 'ALL' || item.status === billStatusFilter;
      const matchesDate = !dateFilter || item.date === dateFilter;
      return matchesText && matchesStatus && matchesDate;
    });
    return sortByPaymentStatus(list);
  }, [customerBills, billSearch, billStatusFilter, dateFilter]);

  const billStats = useMemo(() => {
    return customerBills.reduce(
      (acc, p) => {
        const isUnpaid = String(p.status || '').toLowerCase() === 'unpaid';
        return {
          entries: acc.entries + 1,
          units: acc.units + Number(p.qty || 0),
          value: acc.value + Number(p.totalAmount || 0),
          unpaidCount: acc.unpaidCount + (isUnpaid ? 1 : 0),
        };
      },
      { entries: 0, units: 0, value: 0, unpaidCount: 0 }
    );
  }, [customerBills]);

  const handleOpenCustomer = (customerId) => {
    setSelectedCustomerId(customerId);
    setBillSearch('');
    setBillStatusFilter('ALL');
    setDateFilter('');
    setPayingBill(null);
    setPayError('');
  };

  const handleOpenPayBill = (bill) => {
    const due = getBillDueAmount(bill);
    setPayingBill(bill);
    setPayError('');
    setPayForm({
      paymentMethod: 'GPay',
      amount: String(due),
      transactionId: '',
      paymentDate: new Date().toISOString().slice(0, 10),
      notes: '',
    });
  };

  const handleClosePayBill = () => {
    setPayingBill(null);
    setPayError('');
  };

  const handleConfirmBillPayment = (e) => {
    e.preventDefault();
    if (!selectedCustomer || !payingBill) return;

    const due = getBillDueAmount(payingBill);
    const amount = Number(payForm.amount || 0);
    const method = payForm.paymentMethod;
    const needsRef = method === 'GPay' || method === 'Cheque';
    const refVal = payForm.transactionId.trim();

    if (!amount || amount <= 0) {
      setPayError('Please enter a valid payment amount greater than 0.');
      return;
    }
    if (amount > due + 0.01) {
      setPayError(`Payment amount cannot exceed the balance due (${fmtINR(due)}).`);
      return;
    }
    if (needsRef && !refVal) {
      setPayError(
        method === 'GPay'
          ? 'Please enter the GPay Transaction ID / UTR number.'
          : 'Please enter the Cheque number.'
      );
      return;
    }
    if (
      method === 'Opening Balance' &&
      amount > Number(selectedCustomer.openingBalance || 0) + 0.01
    ) {
      setPayError(
        `Insufficient opening balance (${fmtINR(selectedCustomer.openingBalance)} available).`
      );
      return;
    }

    const result = recordCustomerBillPayment({
      customerId: selectedCustomer.id,
      refId: payingBill.refId,
      amount,
      paymentMethod: method,
      transactionId: needsRef ? refVal : '',
      paymentDate: payForm.paymentDate,
      notes: payForm.notes,
    });

    if (result) {
      const refSuffix = needsRef && refVal ? ` • Ref: ${refVal}` : '';
      setPayToast(
        `Payment of ${fmtINR(result.amount)} recorded for ${payingBill.refId} via ${method}${refSuffix} (Status: ${result.status}).`
      );
      setTimeout(() => setPayToast(''), 4500);
    }
    handleClosePayBill();
  };

  const handleSaveCustomerEdit = (e) => {
    e.preventDefault();
    if (!editingCustomer || !editingCustomer.name.trim()) return;
    updateCustomer(editingCustomer.id, {
      ...editingCustomer,
      name: editingCustomer.name.trim(),
      contactPerson: editingCustomer.contactPerson?.trim() || editingCustomer.name.trim(),
      gstin: (editingCustomer.gstin || '').toUpperCase(),
      openingBalance: Number(editingCustomer.openingBalance || 0),
      creditLimit: Number(editingCustomer.creditLimit || 0),
      outstanding: Number(editingCustomer.outstanding || 0),
    });
    setEditingCustomer(null);
  };

  const storeLabel = branches?.[0]?.name || 'Main Store';

  // ================= DETAIL VIEW (ON CLICKING VIEW) =================
  if (selectedCustomer) {
    const payingDue = payingBill ? getBillDueAmount(payingBill) : 0;
    const payingPaid = payingBill
      ? Number(
          payingBill.paidAmount ??
            (String(payingBill.status || '').toLowerCase() === 'paid'
              ? payingBill.totalAmount
              : 0)
        )
      : 0;
    const payingSubtotal = payingBill
      ? Number(
          (
            Number(payingBill.totalAmount || 0) - Number(payingBill.taxAmount || 0)
          ).toFixed(2)
        )
      : 0;
    const requiresRef =
      payForm.paymentMethod === 'GPay' || payForm.paymentMethod === 'Cheque';

    return (
      <div className="sl-page">
        {payToast && <div className="as-toast">{payToast}</div>}

        {/* Top Action Bar */}
        <div className="sl-detail-topbar">
          <div className="sl-detail-title-group">
            <button
              type="button"
              className="sl-back-btn"
              onClick={() => setSelectedCustomerId(null)}
            >
              <ArrowLeft size={14} />
              <span>Back to Customers</span>
            </button>

            <h1 className="sl-vendor-heading">{selectedCustomer.name}</h1>
            <span className="sl-gstin-pill">{selectedCustomer.customerType}</span>
            <span className="sl-gstin-pill">
              {selectedCustomer.gstin || 'Unregistered'}
            </span>
          </div>

          <button
            type="button"
            className="sl-edit-btn"
            onClick={() => setEditingCustomer({ ...selectedCustomer })}
          >
            <Pencil size={14} />
            <span>Edit Customer</span>
          </button>
        </div>

        {/* Customer Info Summary Card */}
        <div className="sl-info-card">
          <div className="sl-info-grid">
            <div className="sl-info-cell">
              <span className="sl-info-label">CUSTOMER NAME</span>
              <span className="sl-info-val">{selectedCustomer.name}</span>
            </div>

            <div className="sl-info-cell">
              <span className="sl-info-label">CONTACT PERSON</span>
              <span className="sl-info-val">
                {selectedCustomer.contactPerson || selectedCustomer.name}
              </span>
            </div>

            <div className="sl-info-cell">
              <span className="sl-info-label">PHONE / MOBILE</span>
              <span className="sl-info-val">{selectedCustomer.phone}</span>
            </div>

            <div className="sl-info-cell">
              <span className="sl-info-label">EMAIL</span>
              <span className="sl-info-val">{selectedCustomer.email || '—'}</span>
            </div>

            <div className="sl-info-cell">
              <span className="sl-info-label">CITY / STATE</span>
              <span className="sl-info-val">
                {[selectedCustomer.city, selectedCustomer.state].filter(Boolean).join(', ') || '—'}
              </span>
            </div>

            <div className="sl-info-cell">
              <span className="sl-info-label">OPENING BALANCE</span>
              <span className="sl-info-val">
                {fmtINR(selectedCustomer.openingBalance)}
              </span>
            </div>

            <div className="sl-info-cell">
              <span className="sl-info-label">CREDIT LIMIT</span>
              <span className="sl-info-val">
                {fmtINR(selectedCustomer.creditLimit)}
              </span>
            </div>

            <div className="sl-info-cell">
              <span className="sl-info-label">OUTSTANDING DUE</span>
              <span className="sl-info-val">
                {fmtINR(selectedCustomer.outstanding)}
              </span>
            </div>

            <div className="sl-info-cell">
              <span className="sl-info-label">CITY</span>
              <span className="sl-info-val">{selectedCustomer.city || '—'}</span>
            </div>

            <div className="sl-info-cell">
              <span className="sl-info-label">STATE</span>
              <span className="sl-info-val">{selectedCustomer.state || '—'}</span>
            </div>

            <div className="sl-info-cell sl-span-2">
              <span className="sl-info-label">ADDRESS</span>
              <span className="sl-info-val">
                {selectedCustomer.address || '—'}
              </span>
            </div>

            <div className="sl-info-cell">
              <span className="sl-info-label">LAST FOLLOW-UP</span>
              <span className="sl-info-val">
                {selectedCustomer.lastFollowUp || '—'}
              </span>
            </div>

            <div className="sl-info-cell sl-span-2">
              <span className="sl-info-label">NOTES</span>
              <span
                className="sl-info-val sl-notes-truncate"
                title={selectedCustomer.notes}
              >
                {selectedCustomer.notes || '—'}
              </span>
            </div>
          </div>
        </div>

        {/* Sales Bills & Products Purchased by Customer Card */}
        <div className="sl-card">
          <div className="sl-purchases-header">
            <div className="sl-purchases-left">
              <h2 className="sl-purchases-title">
                Sales Bills &amp; Products Purchased
              </h2>
              <div className="sl-stat-pills">
                <span className="sl-pill-gray">
                  Total Bills: <strong>{billStats.entries}</strong>
                </span>
                <span className="sl-pill-blue">
                  Total Units Sold: <strong>{billStats.units}</strong>
                </span>
                <span className="sl-pill-green">
                  Total Sales Value: <strong>{fmtINR(billStats.value)}</strong>
                </span>
                {billStats.unpaidCount > 0 && (
                  <span className="sl-pill-rose">
                    Unpaid Bills: <strong>{billStats.unpaidCount}</strong>
                  </span>
                )}
              </div>
            </div>

            <div className="sl-purchases-filters">
              <div className="sl-search-wrap">
                <Search size={14} className="sl-search-ico" />
                <input
                  type="text"
                  className="sl-search-input"
                  placeholder="Search invoice, product or ref..."
                  value={billSearch}
                  onChange={(e) => setBillSearch(e.target.value)}
                />
              </div>

              <select
                className="sl-date-input"
                style={{ width: '130px' }}
                value={billStatusFilter}
                onChange={(e) => setBillStatusFilter(e.target.value)}
              >
                <option value="ALL">All Status</option>
                <option value="Unpaid">Unpaid</option>
                <option value="Partial">Partial</option>
                <option value="Paid">Paid</option>
              </select>

              <input
                type="date"
                className="sl-date-input"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
              />
            </div>
          </div>

          <div className="sl-purchases-table-wrap">
            <table className="sl-table sl-purchases-table">
              <thead>
                <tr>
                  <th style={{ width: '16%' }}>Date &amp; Invoice #</th>
                  <th style={{ width: '31%' }}>Product, Brand &amp; HSN</th>
                  <th style={{ width: '10%' }}>Qty</th>
                  <th className="sl-num" style={{ width: '18%' }}>
                    Rate &amp; GST
                  </th>
                  <th className="sl-num" style={{ width: '13%' }}>
                    Total (₹)
                  </th>
                  <th className="sl-center" style={{ width: '12%' }}>
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredBills.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="sl-empty">
                      No sales bill records match your filter.
                    </td>
                  </tr>
                ) : (
                  filteredBills.map((row) => (
                    <tr key={row.refId}>
                      <td>
                        <div className="sl-cell-main">{row.date}</div>
                        <div className="sl-mono sl-cell-sub">{row.refId}</div>
                      </td>
                      <td>
                        <div className="sl-prod-name">{row.productName}</div>
                        <div className="sl-brand-model">
                          {row.brandModel} • HSN {row.hsn}
                        </div>
                      </td>
                      <td>
                        <span className="sl-cell-main">
                          {row.qty} {row.unit}
                        </span>
                      </td>
                      <td className="sl-num">
                        <div className="sl-cell-main tabular-nums">
                          {fmtINR(row.rate)}
                        </div>
                        <div className="sl-cell-sub tabular-nums">
                          {row.gstPct}% ({fmtINR(row.taxAmount)})
                        </div>
                      </td>
                      <td className="sl-num sl-total-bold tabular-nums">
                        <div>{fmtINR(row.totalAmount)}</div>
                        {canPayBill(row.status) && Number(row.paidAmount || 0) > 0 && (
                          <div className="sl-cell-sub tabular-nums" style={{ color: '#b45309' }}>
                            Due: {fmtINR(getBillDueAmount(row))}
                          </div>
                        )}
                      </td>
                      <td className="sl-center">
                        <div className="sl-status-cell">
                          <StatusBadge status={row.status} />
                          {row.paymentMethod && (
                            <div className="sl-cell-sub">{row.paymentMethod}</div>
                          )}
                          {row.transactionId && (
                            <div
                              className="sl-mono sl-cell-sub"
                              title={row.transactionId}
                            >
                              Ref: {row.transactionId}
                            </div>
                          )}
                          {canPayBill(row.status) && (
                            <button
                              type="button"
                              className="sl-pay-bill-btn"
                              onClick={() => handleOpenPayBill(row)}
                            >
                              <CreditCard size={12} />
                              <span>Pay Bill</span>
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

        {/* Pay Bill & Invoice Modal */}
        {payingBill && (
          <div className="sl-backdrop" onClick={handleClosePayBill}>
            <form
              className="sl-modal sl-modal-wide"
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleConfirmBillPayment}
            >
              {/* Modal Header */}
              <div className="sl-modal-head">
                <div className="sr-modal-title-group">
                  <div className="sr-modal-icon-box">
                    <FileText size={19} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '15.5px' }}>
                      Invoice — {payingBill.refId}
                    </h3>
                    <p className="sr-modal-sub">
                      {storeLabel} • Issued on{' '}
                      {payingBill.date}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  className="sl-close-btn"
                  onClick={handleClosePayBill}
                  aria-label="Close"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="sl-modal-body" style={{ gap: '14px' }}>
                {/* Customer & Invoice Summary */}
                <div className="sr-cust-box">
                  <div className="sr-cust-left">
                    <div className="sr-cust-eyebrow">CUSTOMER DETAILS</div>
                    <div className="sr-cust-title">{selectedCustomer.name}</div>
                    <div className="sr-cust-meta">{selectedCustomer.phone}</div>
                    <div className="sr-cust-meta">
                      GSTIN: {selectedCustomer.gstin || 'Unregistered'}
                    </div>
                  </div>

                  <div className="sr-cust-right">
                    <div className="sr-meta-line">
                      <span>Status:</span>
                      <StatusBadge status={payingBill.status} />
                    </div>
                    <div className="sr-meta-line">
                      <span>Opening Bal:</span>
                      <strong className="tabular-nums">
                        {fmtINR(selectedCustomer.openingBalance)}
                      </strong>
                    </div>
                    <div className="sr-meta-line">
                      <span>Current Mode:</span>
                      <strong>{payingBill.paymentMethod || '—'}</strong>
                    </div>
                  </div>
                </div>

                {/* Invoice Items Table */}
                <div className="sr-modal-table-wrap">
                  <table className="sr-modal-table">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Product Item</th>
                        <th>HSN</th>
                        <th>Qty</th>
                        <th className="sr-num">Rate</th>
                        <th>GST</th>
                        <th className="sr-num">Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>1</td>
                        <td>
                          <div className="sr-item-bold">
                            {payingBill.productName}
                          </div>
                          <div className="sl-cell-sub">
                            {payingBill.brandModel}
                          </div>
                        </td>
                        <td className="sr-mono">{payingBill.hsn}</td>
                        <td className="sr-nowrap">
                          {payingBill.qty} {payingBill.unit}
                        </td>
                        <td className="sr-num sr-nowrap tabular-nums">
                          {fmtINR(payingBill.rate)}
                        </td>
                        <td>{payingBill.gstPct}%</td>
                        <td className="sr-num sr-item-bold sr-nowrap tabular-nums">
                          {fmtINR(payingBill.totalAmount)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Totals Box */}
                <div className="sr-totals-box">
                  <div className="sr-total-row">
                    <span>Taxable Subtotal</span>
                    <span className="tabular-nums">{fmtINR(payingSubtotal)}</span>
                  </div>
                  <div className="sr-total-row">
                    <span>GST ({payingBill.gstPct}%)</span>
                    <span className="tabular-nums">
                      {fmtINR(payingBill.taxAmount)}
                    </span>
                  </div>
                  <div className="sr-total-row sr-border-bottom">
                    <span>Invoice Total</span>
                    <span className="tabular-nums">
                      {fmtINR(payingBill.totalAmount)}
                    </span>
                  </div>
                  {payingPaid > 0 && (
                    <div className="sr-total-row">
                      <span>Already Paid</span>
                      <span className="tabular-nums" style={{ color: '#059669' }}>
                        − {fmtINR(payingPaid)}
                      </span>
                    </div>
                  )}
                  <div className="sr-grand-row">
                    <strong>Balance Due</strong>
                    <strong className="sr-grand-amt tabular-nums">
                      {fmtINR(payingDue)}
                    </strong>
                  </div>
                </div>

                {/* Payment Details Section */}
                <div className="sl-pay-section">
                  <div className="sl-pay-section-title">Payment Details</div>

                  <div className="sl-m-label">
                    <span>Payment Method *</span>
                    <div className="sl-pay-methods">
                      {PAYMENT_OPTIONS.map((option) => (
                        <button
                          key={option}
                          type="button"
                          className={`sl-pay-method-btn ${
                            payForm.paymentMethod === option ? 'is-active' : ''
                          }`}
                          onClick={() => {
                            setPayError('');
                            setPayForm((prev) => ({
                              ...prev,
                              paymentMethod: option,
                              transactionId:
                                option === 'GPay' || option === 'Cheque'
                                  ? prev.transactionId
                                  : '',
                            }));
                          }}
                        >
                          {option}
                        </button>
                      ))}
                    </div>
                  </div>

                  {payForm.paymentMethod === 'Opening Balance' && (
                    <div className="sl-pay-info-note">
                      Available Opening Balance:{' '}
                      <strong className="tabular-nums">
                        {fmtINR(selectedCustomer.openingBalance)}
                      </strong>
                      {Number(payForm.amount || 0) > 0 &&
                        Number(payForm.amount || 0) <=
                          Number(selectedCustomer.openingBalance || 0) && (
                          <span>
                            {' '}
                            • Remaining after payment:{' '}
                            <strong className="tabular-nums">
                              {fmtINR(
                                Number(selectedCustomer.openingBalance || 0) -
                                  Number(payForm.amount || 0)
                              )}
                            </strong>
                          </span>
                        )}
                    </div>
                  )}

                  <div className="sl-m-grid-2">
                    <label className="sl-m-label">
                      Amount to Pay (₹) *
                      <input
                        type="number"
                        step="0.01"
                        min="0.01"
                        max={payingDue}
                        className="sl-m-input"
                        value={payForm.amount}
                        onChange={(e) => {
                          setPayError('');
                          setPayForm((prev) => ({
                            ...prev,
                            amount: e.target.value,
                          }));
                        }}
                        required
                      />
                    </label>

                    <label className="sl-m-label">
                      Payment Date *
                      <input
                        type="date"
                        className="sl-m-input"
                        value={payForm.paymentDate}
                        onChange={(e) =>
                          setPayForm((prev) => ({
                            ...prev,
                            paymentDate: e.target.value,
                          }))
                        }
                        required
                      />
                    </label>
                  </div>

                  {requiresRef && (
                    <label className="sl-m-label">
                      {payForm.paymentMethod === 'GPay'
                        ? 'GPay Transaction ID / UTR Number *'
                        : 'Cheque Number *'}
                      <input
                        type="text"
                        className="sl-m-input"
                        placeholder={
                          payForm.paymentMethod === 'GPay'
                            ? 'e.g. 435612349876 / UPI Ref ID'
                            : 'e.g. CHQ-004821'
                        }
                        value={payForm.transactionId}
                        onChange={(e) => {
                          setPayError('');
                          setPayForm((prev) => ({
                            ...prev,
                            transactionId: e.target.value,
                          }));
                        }}
                        required
                      />
                    </label>
                  )}

                  <label className="sl-m-label">
                    Notes (Optional)
                    <input
                      type="text"
                      className="sl-m-input"
                      placeholder="Bank name, receiver remark, etc."
                      value={payForm.notes}
                      onChange={(e) =>
                        setPayForm((prev) => ({
                          ...prev,
                          notes: e.target.value,
                        }))
                      }
                    />
                  </label>

                  {payError && <div className="sl-pay-error">{payError}</div>}
                </div>

                <div className="sl-modal-foot">
                  <button
                    type="button"
                    className="sl-back-btn"
                    onClick={handleClosePayBill}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="sl-pay-confirm-btn">
                    <CreditCard size={14} />
                    <span>
                      Confirm Payment ({fmtINR(Number(payForm.amount || 0))})
                    </span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        )}

        {/* Edit Customer Modal */}
        {editingCustomer && (
          <div
            className="sl-backdrop"
            onClick={() => setEditingCustomer(null)}
          >
            <form
              className="sl-modal"
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleSaveCustomerEdit}
            >
              <div className="sl-modal-head">
                <h3>Edit Customer Details</h3>
                <button
                  type="button"
                  className="sl-close-btn"
                  onClick={() => setEditingCustomer(null)}
                >
                  <X size={16} />
                </button>
              </div>

              <div className="sl-modal-body">
                <label className="sl-m-label">
                  Customer Name *
                  <input
                    type="text"
                    className="sl-m-input"
                    value={editingCustomer.name}
                    onChange={(e) =>
                      setEditingCustomer({
                        ...editingCustomer,
                        name: e.target.value,
                      })
                    }
                    required
                  />
                </label>

                <div className="sl-m-grid-2">
                  <label className="sl-m-label">
                    Contact Person
                    <input
                      type="text"
                      className="sl-m-input"
                      value={editingCustomer.contactPerson || ''}
                      onChange={(e) =>
                        setEditingCustomer({
                          ...editingCustomer,
                          contactPerson: e.target.value,
                        })
                      }
                    />
                  </label>

                  <label className="sl-m-label">
                    Phone / Mobile *
                    <input
                      type="text"
                      className="sl-m-input"
                      value={editingCustomer.phone}
                      onChange={(e) =>
                        setEditingCustomer({
                          ...editingCustomer,
                          phone: e.target.value,
                        })
                      }
                      required
                    />
                  </label>
                </div>

                <div className="sl-m-grid-2">
                  <label className="sl-m-label">
                    Email
                    <input
                      type="email"
                      className="sl-m-input"
                      value={editingCustomer.email || ''}
                      onChange={(e) =>
                        setEditingCustomer({
                          ...editingCustomer,
                          email: e.target.value,
                        })
                      }
                    />
                  </label>

                  <label className="sl-m-label">
                    GSTIN
                    <input
                      type="text"
                      className="sl-m-input"
                      maxLength={15}
                      value={editingCustomer.gstin || ''}
                      onChange={(e) =>
                        setEditingCustomer({
                          ...editingCustomer,
                          gstin: e.target.value.toUpperCase(),
                        })
                      }
                    />
                  </label>
                </div>

                <div className="sl-m-grid-2">
                  <label className="sl-m-label">
                    Segment
                    <select
                      className="sl-m-input"
                      value={editingCustomer.customerType || 'B2B'}
                      onChange={(e) =>
                        setEditingCustomer({
                          ...editingCustomer,
                          customerType: e.target.value,
                        })
                      }
                    >
                      <option value="B2B">B2B</option>
                      <option value="B2C">B2C</option>
                      <option value="B2G">B2G</option>
                      <option value="D2C">D2C</option>
                      <option value="C2B">C2B</option>
                      <option value="C2C">C2C</option>
                    </select>
                  </label>

                  <label className="sl-m-label">
                    State
                    <input
                      type="text"
                      className="sl-m-input"
                      value={editingCustomer.state || 'Kerala'}
                      onChange={(e) =>
                        setEditingCustomer({
                          ...editingCustomer,
                          state: e.target.value,
                        })
                      }
                    />
                  </label>
                </div>

                <div className="sl-m-grid-2">
                  <label className="sl-m-label">
                    City
                    <input
                      type="text"
                      className="sl-m-input"
                      value={editingCustomer.city || ''}
                      onChange={(e) =>
                        setEditingCustomer({
                          ...editingCustomer,
                          city: e.target.value,
                        })
                      }
                    />
                  </label>

                  <label className="sl-m-label">
                    State
                    <input
                      type="text"
                      className="sl-m-input"
                      value={editingCustomer.state || ''}
                      onChange={(e) =>
                        setEditingCustomer({
                          ...editingCustomer,
                          state: e.target.value,
                        })
                      }
                    />
                  </label>
                </div>

                <div className="sl-m-grid-2">
                  <label className="sl-m-label">
                    Opening Balance (₹)
                    <input
                      type="number"
                      className="sl-m-input"
                      value={editingCustomer.openingBalance}
                      onChange={(e) =>
                        setEditingCustomer({
                          ...editingCustomer,
                          openingBalance: e.target.value,
                        })
                      }
                    />
                  </label>

                  <label className="sl-m-label">
                    Credit Limit (₹)
                    <input
                      type="number"
                      className="sl-m-input"
                      value={editingCustomer.creditLimit}
                      onChange={(e) =>
                        setEditingCustomer({
                          ...editingCustomer,
                          creditLimit: e.target.value,
                        })
                      }
                    />
                  </label>
                </div>

                <label className="sl-m-label">
                  Outstanding Balance (₹)
                  <input
                    type="number"
                    className="sl-m-input"
                    value={editingCustomer.outstanding}
                    onChange={(e) =>
                      setEditingCustomer({
                        ...editingCustomer,
                        outstanding: e.target.value,
                      })
                    }
                  />
                </label>

                <label className="sl-m-label">
                  Address
                  <input
                    type="text"
                    className="sl-m-input"
                    value={editingCustomer.address || ''}
                    onChange={(e) =>
                      setEditingCustomer({
                        ...editingCustomer,
                        address: e.target.value,
                      })
                    }
                  />
                </label>

                <label className="sl-m-label">
                  Notes
                  <input
                    type="text"
                    className="sl-m-input"
                    value={editingCustomer.notes || ''}
                    onChange={(e) =>
                      setEditingCustomer({
                        ...editingCustomer,
                        notes: e.target.value,
                      })
                    }
                  />
                </label>

                <div className="sl-modal-foot">
                  <button
                    type="button"
                    className="sl-back-btn"
                    onClick={() => setEditingCustomer(null)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="sl-edit-btn">
                    Save Changes
                  </button>
                </div>
              </div>
            </form>
          </div>
        )}
      </div>
    );
  }

  // ================= MAIN DIRECTORY LIST VIEW =================
  return (
    <div className="sl-page">
      <div className="sl-card">
        <div className="sl-dir-header" style={{ flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <h2 className="sl-dir-title">
              Customer Directory ({filteredDirectory.length})
            </h2>
            <span className="sl-branch-pill">{storeLabel}</span>
          </div>

          <div className="sl-purchases-filters">
            <div className="sl-search-wrap">
              <Search size={14} className="sl-search-ico" />
              <input
                type="text"
                className="sl-search-input"
                placeholder="Search customer, phone, GSTIN..."
                value={directorySearch}
                onChange={(e) => setDirectorySearch(e.target.value)}
              />
            </div>

            <select
              className="sl-date-input"
              style={{ width: '135px' }}
              value={segmentFilter}
              onChange={(e) => setSegmentFilter(e.target.value)}
            >
              <option value="ALL">All Segments</option>
              <option value="B2B">B2B</option>
              <option value="B2C">B2C</option>
              <option value="B2G">B2G</option>
              <option value="D2C">D2C</option>
              <option value="C2B">C2B</option>
              <option value="C2C">C2C</option>
            </select>

            <button
              type="button"
              className="sl-edit-btn"
              onClick={() => navigate('/customers/add')}
            >
              <Plus size={14} />
              <span>Add Customer</span>
            </button>
          </div>
        </div>

        <div className="sl-table-wrap">
          <table className="sl-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Phone</th>
                <th>GSTIN</th>
                <th className="sl-num">Outstanding</th>
                <th className="sl-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredDirectory.length === 0 ? (
                <tr>
                  <td colSpan={5} className="sl-empty">
                    No customers match your search filter.
                  </td>
                </tr>
              ) : (
                filteredDirectory.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <div className="sl-vendor-name">{c.name}</div>
                      <div className="sl-vendor-sub">
                        {c.contactPerson || c.name} • {c.city} • {c.customerType}
                      </div>
                    </td>
                    <td className="sl-nowrap">{c.phone}</td>
                    <td className="sl-mono sl-nowrap">
                      {c.gstin || 'Unregistered'}
                    </td>
                    <td className="sl-num sl-bal-bold sl-nowrap tabular-nums">
                      {fmtINR(c.outstanding)}
                    </td>
                    <td className="sl-center">
                      <button
                        type="button"
                        className="sl-view-btn"
                        onClick={() => handleOpenCustomer(c.id)}
                      >
                        <Eye size={14} />
                        <span>View</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
