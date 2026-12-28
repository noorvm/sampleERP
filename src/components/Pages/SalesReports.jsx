import React, { useMemo, useState } from 'react';
import {
  FileText,
  RotateCcw,
  Search,
  Download,
  Eye,
  X,
} from 'lucide-react';

const DUMMY_SALES = [
  {
    invoiceNo: 'INV-2026-3128',
    issuedBy: 'Noor Mohammed',
    branch: 'Main Store',
    date: '2026-12-17',
    type: 'GST',
    customerName: 'Malabar Hypermarket Pvt Ltd',
    customerPhone: '+91 98470 44120',
    customerGstin: '32AABCM8921F1Z4',
    productsSummary: '2D Wireless Barcode Scanner (3x) +1 more',
    itemsCountLabel: '5 items',
    paymentMode: 'UPI',
    taxableSubtotal: 36949.15,
    taxAndCess: 6650.85,
    totalAmount: 43600.0,
    status: 'Paid',
    items: [
      {
        name: '2D Wireless Barcode Scanner',
        hsn: '84716090',
        qty: '3 Pcs',
        rate: 6200.0,
        gstPct: 18,
        amount: 18600.0,
      },
      {
        name: 'Thermal Receipt Printer 80mm',
        hsn: '84433290',
        qty: '2 Pcs',
        rate: 12500.0,
        gstPct: 18,
        amount: 25000.0,
      },
    ],
  },
  {
    invoiceNo: 'INV-2026-3127',
    issuedBy: 'Noor Mohammed',
    branch: 'Main Store',
    date: '2026-12-17',
    type: 'Retail',
    customerName: 'Arjun Menon',
    customerPhone: '+91 97452 11092',
    customerGstin: '',
    productsSummary: 'Fresh Full Cream Milk 1L (8x) +1 more',
    itemsCountLabel: '10 items',
    paymentMode: 'Cash',
    taxableSubtotal: 1174.57,
    taxAndCess: 81.43,
    totalAmount: 1256.0,
    status: 'Paid',
    items: [
      {
        name: 'Fresh Full Cream Milk 1L',
        hsn: '04012000',
        qty: '8 Pcs',
        rate: 62.0,
        gstPct: 0,
        amount: 496.0,
      },
      {
        name: 'Assorted Bakery Pack',
        hsn: '19059090',
        qty: '2 Pcs',
        rate: 380.0,
        gstPct: 12,
        amount: 760.0,
      },
    ],
  },
  {
    invoiceNo: 'INV-2026-3126',
    issuedBy: 'Noor Mohammed',
    branch: 'Main Store',
    date: '2026-12-17',
    type: 'GST',
    customerName: 'Fathima Traders & Bakery',
    customerPhone: '+91 94471 29834',
    customerGstin: '32AAACF4410D1Z9',
    productsSummary: 'Smart LED Display 43" 4K (1x)',
    itemsCountLabel: '1 item',
    paymentMode: 'Card',
    taxableSubtotal: 22457.63,
    taxAndCess: 4042.37,
    totalAmount: 26500.0,
    status: 'Paid',
    items: [
      {
        name: 'Smart LED Display 43" 4K',
        hsn: '85287217',
        qty: '1 Pcs',
        rate: 26500.0,
        gstPct: 18,
        amount: 26500.0,
      },
    ],
  },
  {
    invoiceNo: 'INV-2026-3125',
    issuedBy: 'Noor Mohammed',
    branch: 'Main Store',
    date: '2026-12-17',
    type: 'GST',
    customerName: 'Kannur Co-op Medicals',
    customerPhone: '+91 94001 55821',
    customerGstin: '32AABCK1190M1Z2',
    productsSummary: 'Touch POS Terminal Dual Screen 15.6" (1x)',
    itemsCountLabel: '1 item',
    paymentMode: 'UPI',
    taxableSubtotal: 29237.29,
    taxAndCess: 5262.71,
    totalAmount: 34500.0,
    status: 'Unpaid',
    items: [
      {
        name: 'Touch POS Terminal Dual Screen 15.6"',
        hsn: '84714190',
        qty: '1 Pcs',
        rate: 34500.0,
        gstPct: 18,
        amount: 34500.0,
      },
    ],
  },
];

const fmtINR = (val) =>
  `₹${Number(val || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export default function SalesReports() {
  const [selectedDate, setSelectedDate] = useState('2026-12-17');
  const [showAllDates, setShowAllDates] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewingInvoice, setViewingInvoice] = useState(null);

  // Filter + strictly sort by status: Unpaid first, then Paid
  const filteredSales = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = DUMMY_SALES.filter((bill) => {
      const matchesDate = showAllDates || !selectedDate || bill.date === selectedDate;
      const matchesQuery =
        !q ||
        bill.invoiceNo.toLowerCase().includes(q) ||
        bill.customerName.toLowerCase().includes(q) ||
        bill.productsSummary.toLowerCase().includes(q) ||
        bill.paymentMode.toLowerCase().includes(q);
      return matchesDate && matchesQuery;
    });

    const statusOrder = { Unpaid: 0, Paid: 1 };
    return [...filtered].sort((a, b) => {
      const sDiff = (statusOrder[a.status] ?? 2) - (statusOrder[b.status] ?? 2);
      if (sDiff !== 0) return sDiff;
      return b.invoiceNo.localeCompare(a.invoiceNo);
    });
  }, [selectedDate, showAllDates, searchQuery]);

  const handleDownloadRowInvoice = (bill) => {
    const lines = [
      `${bill.type} Invoice — ${bill.invoiceNo}`,
      `${bill.branch} • Issued by ${bill.issuedBy} on ${bill.date}`,
      `Customer: ${bill.customerName} (${bill.customerPhone})`,
      bill.customerGstin ? `GSTIN: ${bill.customerGstin}` : '',
      `Payment Mode: ${bill.paymentMode} | Status: ${bill.status}`,
      '----------------------------------------',
      ...bill.items.map(
        (it, i) =>
          `${i + 1}. ${it.name} | HSN: ${it.hsn} | ${it.qty} | ${fmtINR(it.rate)} | GST ${it.gstPct}% | ${fmtINR(it.amount)}`
      ),
      '----------------------------------------',
      `Taxable Subtotal: ${fmtINR(bill.taxableSubtotal)}`,
      `Tax & Cess: ${fmtINR(bill.taxAndCess)}`,
      `Grand Total: ${fmtINR(bill.totalAmount)}`,
    ].filter(Boolean);

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${bill.invoiceNo}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="sr-page">
      {/* Top Header & Filter Toolbar */}
      <div className="sr-header">
        <div>
          <h1 className="sr-title">Sales History</h1>
          <p className="sr-subtitle">
            {showAllDates
              ? 'Showing bills for all dates (Unpaid first)'
              : `Showing bills for ${selectedDate} (Unpaid first)`}
          </p>
        </div>

        <div className="sr-toolbar">
          <input
            type="date"
            className="sr-date-input"
            value={selectedDate}
            onChange={(e) => {
              setSelectedDate(e.target.value);
              setShowAllDates(false);
            }}
          />

          <button
            type="button"
            className={`sr-all-dates-btn ${showAllDates ? 'is-active' : ''}`}
            onClick={() => setShowAllDates((prev) => !prev)}
          >
            <RotateCcw size={14} />
            <span>Show All Dates</span>
          </button>

          <div className="sr-search-box">
            <Search size={14} className="sr-search-icon" />
            <input
              type="text"
              className="sr-search-input"
              placeholder="Search Invoice #, Customer, or Product..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <button
            type="button"
            className="sr-pdf-btn"
            onClick={() => window.print()}
          >
            <Download size={14} />
            <span>Download PDF</span>
          </button>
        </div>
      </div>

      {/* Main Sales History Table Card */}
      <div className="sr-card">
        <div className="sr-table-wrap">
          <table className="sr-table">
            <thead>
              <tr>
                <th>Invoice / Bill No</th>
                <th>Date</th>
                <th>Type</th>
                <th>Customer</th>
                <th>Products &amp; Qty</th>
                <th>Payment</th>
                <th className="sr-num">Tax &amp; Cess</th>
                <th className="sr-num">Total (₹)</th>
                <th>Status</th>
                <th>Invoice</th>
              </tr>
            </thead>
            <tbody>
              {filteredSales.length === 0 ? (
                <tr>
                  <td colSpan={10} className="sr-empty">
                    No sales invoices found for the selected filter.
                  </td>
                </tr>
              ) : (
                filteredSales.map((bill) => (
                  <tr key={bill.invoiceNo}>
                    {/* Invoice / Bill No */}
                    <td>
                      <div className="sr-inv-cell">
                        <FileText size={16} className="sr-inv-icon" />
                        <div>
                          <div className="sr-inv-no">{bill.invoiceNo}</div>
                          <div className="sr-inv-by">By {bill.issuedBy}</div>
                        </div>
                      </div>
                    </td>

                    {/* Date */}
                    <td className="sr-nowrap sr-date-cell">{bill.date}</td>

                    {/* Type Pill */}
                    <td>
                      <span className="sr-type-pill">{bill.type}</span>
                    </td>

                    {/* Customer */}
                    <td>
                      <div className="sr-cust-name">{bill.customerName}</div>
                      <div className="sr-cust-phone">{bill.customerPhone}</div>
                    </td>

                    {/* Products & Qty */}
                    <td>
                      <div className="sr-prod-summary">{bill.productsSummary}</div>
                      <div className="sr-prod-count">{bill.itemsCountLabel}</div>
                    </td>

                    {/* Payment Pill */}
                    <td>
                      <span className="sr-pay-pill">{bill.paymentMode}</span>
                    </td>

                    {/* Tax & Cess */}
                    <td className="sr-num sr-nowrap">{fmtINR(bill.taxAndCess)}</td>

                    {/* Total */}
                    <td className="sr-num sr-total-bold sr-nowrap">
                      {fmtINR(bill.totalAmount)}
                    </td>

                    {/* Status Pill */}
                    <td>
                      <span
                        className={
                          bill.status === 'Paid'
                            ? 'sr-status-paid'
                            : 'sr-status-unpaid'
                        }
                      >
                        {bill.status}
                      </span>
                    </td>

                    {/* Invoice Actions */}
                    <td>
                      <div className="sr-actions">
                        <button
                          type="button"
                          className="sr-view-btn"
                          onClick={() => setViewingInvoice(bill)}
                        >
                          <Eye size={13} />
                          <span>View</span>
                        </button>
                        <button
                          type="button"
                          className="sr-dl-icon-btn"
                          title={`Download ${bill.invoiceNo}`}
                          onClick={() => handleDownloadRowInvoice(bill)}
                        >
                          <Download size={13} />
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

      {/* ================= GST INVOICE PREVIEW MODAL ================= */}
      {viewingInvoice && (
        <div
          className="sr-backdrop"
          onClick={() => setViewingInvoice(null)}
        >
          <div
            className="sr-modal"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="sr-modal-head">
              <div className="sr-modal-title-group">
                <div className="sr-modal-icon-box">
                  <FileText size={19} />
                </div>
                <div>
                  <h2 className="sr-modal-title">
                    {viewingInvoice.type} Invoice — {viewingInvoice.invoiceNo}
                  </h2>
                  <p className="sr-modal-sub">
                    {viewingInvoice.branch} • Issued by {viewingInvoice.issuedBy}{' '}
                    on {viewingInvoice.date}
                  </p>
                </div>
              </div>

              <button
                type="button"
                className="sr-close-btn"
                onClick={() => setViewingInvoice(null)}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            {/* Customer Details Box */}
            <div className="sr-cust-box">
              <div className="sr-cust-left">
                <div className="sr-cust-eyebrow">CUSTOMER DETAILS</div>
                <div className="sr-cust-title">{viewingInvoice.customerName}</div>
                <div className="sr-cust-meta">{viewingInvoice.customerPhone}</div>
                {viewingInvoice.customerGstin && (
                  <div className="sr-cust-meta">
                    GSTIN: {viewingInvoice.customerGstin}
                  </div>
                )}
              </div>

              <div className="sr-cust-right">
                <div className="sr-meta-line">
                  <span>Type:</span>
                  <span className="sr-type-pill">{viewingInvoice.type}</span>
                </div>
                <div className="sr-meta-line">
                  <span>Payment Mode:</span>
                  <strong>{viewingInvoice.paymentMode}</strong>
                </div>
                <div className="sr-meta-line">
                  <span>Status:</span>
                  <span
                    className={
                      viewingInvoice.status === 'Paid'
                        ? 'sr-status-paid'
                        : 'sr-status-unpaid'
                    }
                  >
                    {viewingInvoice.status}
                  </span>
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
                  {viewingInvoice.items.map((item, idx) => (
                    <tr key={`${item.name}-${idx}`}>
                      <td>{idx + 1}</td>
                      <td className="sr-item-bold">{item.name}</td>
                      <td className="sr-mono">{item.hsn}</td>
                      <td className="sr-nowrap">{item.qty}</td>
                      <td className="sr-num sr-nowrap">{fmtINR(item.rate)}</td>
                      <td>{item.gstPct}%</td>
                      <td className="sr-num sr-item-bold sr-nowrap">
                        {fmtINR(item.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Totals Summary */}
            <div className="sr-totals-box">
              <div className="sr-total-row">
                <span>Taxable Subtotal</span>
                <span>{fmtINR(viewingInvoice.taxableSubtotal)}</span>
              </div>
              <div className="sr-total-row sr-border-bottom">
                <span>Tax &amp; Cess</span>
                <span>{fmtINR(viewingInvoice.taxAndCess)}</span>
              </div>
              <div className="sr-grand-row">
                <strong>Grand Total</strong>
                <strong className="sr-grand-amt">
                  {fmtINR(viewingInvoice.totalAmount)}
                </strong>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="sr-modal-foot">
              <button
                type="button"
                className="sr-close-foot-btn"
                onClick={() => setViewingInvoice(null)}
              >
                Close
              </button>
              <button
                type="button"
                className="sr-pdf-btn"
                onClick={() => handleDownloadRowInvoice(viewingInvoice)}
              >
                <Download size={14} />
                <span>Download PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}