import React, { useState } from 'react';
import {
  Download,
  FileText,
  Printer,
  X,
} from 'lucide-react';
import StatusBadge from './StatusBadge';
import './TransactionBillPreviewModal.css';

function formatAmountINR(value) {
  const num = Number(value) || 0;
  return `₹ ${num.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function getPaidAmount(record, fallbackStatus) {
  const total = Number(record?.totalAmount || 0);
  if (record?.paidAmount !== undefined && record?.paidAmount !== null) {
    return Number(record.paidAmount);
  }
  return String(fallbackStatus || record?.status || '').toLowerCase() === 'paid'
    ? total
    : 0;
}

const ONES = [
  '',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Eleven',
  'Twelve',
  'Thirteen',
  'Fourteen',
  'Fifteen',
  'Sixteen',
  'Seventeen',
  'Eighteen',
  'Nineteen',
];

const TENS = [
  '',
  '',
  'Twenty',
  'Thirty',
  'Forty',
  'Fifty',
  'Sixty',
  'Seventy',
  'Eighty',
  'Ninety',
];

function twoDigitsToWords(n) {
  if (n < 20) return ONES[n];
  const ten = Math.floor(n / 10);
  const one = n % 10;
  return one ? `${TENS[ten]} ${ONES[one]}` : TENS[ten];
}

function threeDigitsToWords(n) {
  const hundred = Math.floor(n / 100);
  const rest = n % 100;
  if (hundred && rest) return `${ONES[hundred]} Hundred ${twoDigitsToWords(rest)}`;
  if (hundred) return `${ONES[hundred]} Hundred`;
  return twoDigitsToWords(rest);
}

function amountToINRWords(value) {
  const num = Math.max(0, Number(value) || 0);
  let rupees = Math.floor(num);
  const paise = Math.round((num - rupees) * 100);

  if (rupees === 0 && paise === 0) return 'Rupees Zero Only';

  const parts = [];
  const crores = Math.floor(rupees / 10000000);
  rupees %= 10000000;
  const lakhs = Math.floor(rupees / 100000);
  rupees %= 100000;
  const thousands = Math.floor(rupees / 1000);
  rupees %= 1000;

  if (crores > 0) parts.push(`${threeDigitsToWords(crores)} Crore`);
  if (lakhs > 0) parts.push(`${twoDigitsToWords(lakhs)} Lakh`);
  if (thousands > 0) parts.push(`${twoDigitsToWords(thousands)} Thousand`);
  if (rupees > 0) parts.push(threeDigitsToWords(rupees));

  let result = parts.length > 0 ? `Rupees ${parts.join(' ')}` : 'Rupees Zero';
  if (paise > 0) {
    result += ` and ${twoDigitsToWords(paise)} Paise`;
  }
  return `${result} Only`;
}

function getCompanyInitials(name) {
  const words = String(name || 'SB')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length >= 2) return `${words[0][0]}${words[1][0]}`.toUpperCase();
  return String(words[0] || 'SB').slice(0, 2).toUpperCase();
}

export default function TransactionBillPreviewModal({
  transaction,
  readableDate,
  metric,
  branchName,
  matchedRecord,
  companySettings,
  onClose,
}) {
  const [mobileTab, setMobileTab] = useState('pdf'); // 'details' | 'pdf'

  if (!transaction) return null;

  const isSales = metric === 'sales';
  const metricClass = isSales ? 'is-sales' : 'is-costs';
  const metricLabel = isSales ? 'Sales / Income' : 'Costs / Expenses';
  const docTitle = isSales ? 'TAX INVOICE' : 'EXPENSE VOUCHER';
  const docTypePill = isSales ? 'Sales Invoice' : 'Expense Voucher';
  const displayTotal = Number(transaction.amount) || 0;

  const companyName = companySettings?.companyName || 'SKYOBYTE RETAIL PVT LTD';
  const companyAddress = companySettings?.registeredAddress || '';
  const companyGst = companySettings?.gstNumber || '';
  const companyPan = companySettings?.panNumber || '';
  const companyEmail = companySettings?.adminEmail || '';
  const companyStateCode = companySettings?.stateCode || '';
  const companyUpi = companySettings?.storeUpiId || '';
  const invoiceFooter =
    companySettings?.invoiceFooter ||
    'Goods once sold will not be taken back without original invoice. Subject to local jurisdiction.';

  const hasSalesBreakdown = isSales && Boolean(matchedRecord);
  const subtotal = hasSalesBreakdown
    ? Number(matchedRecord.subtotal || 0)
    : displayTotal;
  const cgstAmount = hasSalesBreakdown ? Number(matchedRecord.cgstAmount || 0) : 0;
  const sgstAmount = hasSalesBreakdown ? Number(matchedRecord.sgstAmount || 0) : 0;
  const igstAmount = hasSalesBreakdown ? Number(matchedRecord.igstAmount || 0) : 0;
  const gstAmount = hasSalesBreakdown ? Number(matchedRecord.gstAmount || 0) : 0;
  const billTotal = hasSalesBreakdown
    ? Number(matchedRecord.totalAmount || displayTotal)
    : displayTotal;
  const paidAmount = hasSalesBreakdown
    ? getPaidAmount(matchedRecord, matchedRecord.status)
    : displayTotal;
  const balanceDue = Math.max(0, billTotal - paidAmount);

  const lineItems =
    isSales && Array.isArray(matchedRecord?.items) && matchedRecord.items.length > 0
      ? matchedRecord.items
      : null;

  const statusText = matchedRecord?.status || '';
  const statusStampClass =
    statusText === 'Paid' || statusText === 'Approved'
      ? 'is-green'
      : statusText === 'Partial' || statusText === 'Pending'
      ? 'is-amber'
      : statusText === 'Unpaid' || statusText === 'Overdue' || statusText === 'Rejected'
      ? 'is-red'
      : 'is-slate';

  const handleDownload = () => {
    const lines = [
      companyName,
      companyAddress,
      companyGst ? `GSTIN: ${companyGst}` : '',
      '--------------------------------------------------',
      `${docTitle}: ${transaction.id}`,
      `DATE: ${readableDate}     STORE: ${branchName}`,
      `${isSales ? 'CUSTOMER' : 'PAYEE'}: ${transaction.party}`,
      isSales && matchedRecord?.customerGstin
        ? `GSTIN: ${matchedRecord.customerGstin}`
        : '',
      !isSales && matchedRecord?.title ? `TITLE: ${matchedRecord.title}` : '',
      !isSales && matchedRecord?.reference
        ? `REFERENCE: ${matchedRecord.reference}`
        : '',
      `CATEGORY: ${transaction.category}`,
      `PAYMENT MODE: ${transaction.paymentMode}${statusText ? `   STATUS: ${statusText}` : ''}`,
      '--------------------------------------------------',
      ...(lineItems
        ? lineItems.map(
            (it) =>
              `${it.name} | ${it.qty} ${it.unit} x Rs.${Number(it.rate).toFixed(2)} | GST ${it.effGstPct ?? it.gstPct ?? 0}% = Rs.${Number(it.totalAmount).toFixed(2)}`
          )
        : [
            `${transaction.category}${
              !isSales && matchedRecord?.title ? ` - ${matchedRecord.title}` : ''
            } | Rs.${displayTotal.toFixed(2)}`,
          ]),
      '--------------------------------------------------',
      ...(hasSalesBreakdown
        ? [
            `Taxable Subtotal: Rs.${subtotal.toFixed(2)}`,
            igstAmount > 0
              ? `IGST: Rs.${igstAmount.toFixed(2)}`
              : `CGST: Rs.${cgstAmount.toFixed(2)} | SGST: Rs.${sgstAmount.toFixed(2)}`,
            `Invoice Total: Rs.${billTotal.toFixed(2)}`,
            `Paid: Rs.${paidAmount.toFixed(2)}   Balance Due: Rs.${balanceDue.toFixed(2)}`,
          ]
        : [`Total Amount: Rs.${displayTotal.toFixed(2)}`]),
    ].filter(Boolean);

    const blob = new Blob([lines.join('\n')], {
      type: 'text/plain;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${transaction.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="tpv-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${docTypePill} preview for ${transaction.id}`}
    >
      <div className="tpv-shell" onClick={(e) => e.stopPropagation()}>
        {/* Top PDF Viewer Toolbar */}
        <div className="tpv-toolbar">
          <div className="tpv-toolbar-left">
            <div className="tpv-file-icon">
              <FileText size={16} />
            </div>
            <div className="tpv-file-meta">
              <span className="tpv-filename">{transaction.id}.pdf</span>
              <span className={`tpv-type-pill ${metricClass}`}>
                {docTypePill}
              </span>
            </div>
          </div>

          <div className="tpv-mobile-tabs" role="tablist" aria-label="Preview view">
            <button
              type="button"
              role="tab"
              aria-selected={mobileTab === 'details'}
              className={`tpv-tab-btn${mobileTab === 'details' ? ' is-active' : ''}`}
              onClick={() => setMobileTab('details')}
            >
              Details
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mobileTab === 'pdf'}
              className={`tpv-tab-btn${mobileTab === 'pdf' ? ' is-active' : ''}`}
              onClick={() => setMobileTab('pdf')}
            >
              PDF Preview
            </button>
          </div>

          <div className="tpv-toolbar-actions">
            <button
              type="button"
              className="tpv-tool-btn"
              onClick={handleDownload}
            >
              <Download size={14} />
              <span>Download</span>
            </button>
            <button
              type="button"
              className="tpv-tool-btn is-primary"
              onClick={() => window.print()}
            >
              <Printer size={14} />
              <span>Print / Save PDF</span>
            </button>
            <button
              type="button"
              className="tpv-close-btn"
              onClick={onClose}
              aria-label="Close bill preview"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Split Body: Left Details + Right PDF Preview Sheet */}
        <div className="tpv-body">
          {/* Left Pane: Transaction Details */}
          <aside
            className={`tpv-details-pane${
              mobileTab === 'details' ? ' is-mobile-open' : ''
            }`}
          >
            <div className={`tpv-detail-hero ${metricClass}`}>
              <div className="tpv-detail-hero-top">
                <span className="tpv-detail-hero-label">
                  {isSales ? 'Sale / Income Amount' : 'Cost / Expense Amount'}
                </span>
                {statusText && <StatusBadge status={statusText} />}
              </div>
              <div className={`tpv-detail-hero-amount ${metricClass}`}>
                {formatAmountINR(displayTotal)}
              </div>
              <div className="tpv-detail-hero-party">{transaction.party}</div>
            </div>

            <div className="tpv-detail-card">
              <div className="tpv-detail-card-title">Overview</div>
              <div className="tpv-detail-row">
                <span className="tpv-detail-label">Transaction ID</span>
                <span className="tpv-detail-value is-accent">
                  {transaction.id}
                </span>
              </div>
              <div className="tpv-detail-row">
                <span className="tpv-detail-label">Date</span>
                <span className="tpv-detail-value">{readableDate}</span>
              </div>
              <div className="tpv-detail-row">
                <span className="tpv-detail-label">Type</span>
                <span className="tpv-detail-value">{metricLabel}</span>
              </div>
              <div className="tpv-detail-row">
                <span className="tpv-detail-label">Store / Branch</span>
                <span className="tpv-detail-value">{branchName}</span>
              </div>
              <div className="tpv-detail-row">
                <span className="tpv-detail-label">
                  {isSales ? 'Customer / Party' : 'Payee / Vendor'}
                </span>
                <span className="tpv-detail-value">{transaction.party}</span>
              </div>
              <div className="tpv-detail-row">
                <span className="tpv-detail-label">Category</span>
                <span className="tpv-detail-value">{transaction.category}</span>
              </div>
              <div className="tpv-detail-row">
                <span className="tpv-detail-label">Payment Mode</span>
                <span className="tpv-mode-chip">{transaction.paymentMode}</span>
              </div>
              {isSales && matchedRecord?.customerGstin && (
                <div className="tpv-detail-row">
                  <span className="tpv-detail-label">Customer GSTIN</span>
                  <span className="tpv-detail-value">
                    {matchedRecord.customerGstin}
                  </span>
                </div>
              )}
              {!isSales && matchedRecord?.title && (
                <div className="tpv-detail-row">
                  <span className="tpv-detail-label">Title</span>
                  <span className="tpv-detail-value">{matchedRecord.title}</span>
                </div>
              )}
              {!isSales && matchedRecord?.reference && (
                <div className="tpv-detail-row">
                  <span className="tpv-detail-label">Reference</span>
                  <span className="tpv-detail-value">
                    {matchedRecord.reference}
                  </span>
                </div>
              )}
              {!isSales && matchedRecord?.submittedBy && (
                <div className="tpv-detail-row">
                  <span className="tpv-detail-label">Submitted By</span>
                  <span className="tpv-detail-value">
                    {matchedRecord.submittedBy}
                  </span>
                </div>
              )}
            </div>

            {hasSalesBreakdown && (
              <div className="tpv-detail-card">
                <div className="tpv-detail-card-title">Invoice Breakdown</div>
                <div className="tpv-detail-row">
                  <span className="tpv-detail-label">Taxable Subtotal</span>
                  <span className="tpv-detail-value is-num">
                    {formatAmountINR(subtotal)}
                  </span>
                </div>
                {cgstAmount > 0 && (
                  <div className="tpv-detail-row">
                    <span className="tpv-detail-label">CGST</span>
                    <span className="tpv-detail-value is-num">
                      {formatAmountINR(cgstAmount)}
                    </span>
                  </div>
                )}
                {sgstAmount > 0 && (
                  <div className="tpv-detail-row">
                    <span className="tpv-detail-label">SGST</span>
                    <span className="tpv-detail-value is-num">
                      {formatAmountINR(sgstAmount)}
                    </span>
                  </div>
                )}
                {igstAmount > 0 && (
                  <div className="tpv-detail-row">
                    <span className="tpv-detail-label">IGST</span>
                    <span className="tpv-detail-value is-num">
                      {formatAmountINR(igstAmount)}
                    </span>
                  </div>
                )}
                <div className="tpv-detail-row">
                  <span className="tpv-detail-label">Total GST</span>
                  <span className="tpv-detail-value is-num">
                    {formatAmountINR(gstAmount)}
                  </span>
                </div>
                {matchedRecord.marginGained !== undefined && (
                  <div className="tpv-detail-row">
                    <span className="tpv-detail-label">Margin Gained</span>
                    <span className="tpv-detail-value is-num is-sales">
                      {formatAmountINR(matchedRecord.marginGained)}
                      {billTotal > 0
                        ? ` (${(
                            (Number(matchedRecord.marginGained) / billTotal) *
                            100
                          ).toFixed(2)}%)`
                        : ''}
                    </span>
                  </div>
                )}
                <div className="tpv-detail-row">
                  <span className="tpv-detail-label">Paid Amount</span>
                  <span className="tpv-detail-value is-num">
                    {formatAmountINR(paidAmount)}
                  </span>
                </div>
                {balanceDue > 0 && (
                  <div className="tpv-detail-row">
                    <span className="tpv-detail-label">Balance Due</span>
                    <span className="tpv-detail-value is-num is-danger">
                      {formatAmountINR(balanceDue)}
                    </span>
                  </div>
                )}
              </div>
            )}
          </aside>

          {/* Right Pane: A4 PDF Document Preview */}
          <div
            className={`tpv-pdf-canvas${
              mobileTab === 'pdf' ? ' is-mobile-open' : ''
            }`}
          >
            <div className="tpv-pdf-sheet">
              {/* Document Letterhead */}
              <div className="tpv-doc-header">
                <div className="tpv-doc-brand">
                  <div className="tpv-doc-logo">
                    {getCompanyInitials(companyName)}
                  </div>
                  <div>
                    <div className="tpv-doc-company">{companyName}</div>
                    {companyAddress && (
                      <div className="tpv-doc-company-sub">{companyAddress}</div>
                    )}
                    <div className="tpv-doc-company-meta">
                      {branchName && <span>Branch: {branchName}</span>}
                      {companyGst && <span>GSTIN: {companyGst}</span>}
                      {companyPan && <span>PAN: {companyPan}</span>}
                    </div>
                    {(companyEmail || companyStateCode) && (
                      <div className="tpv-doc-company-meta">
                        {companyEmail && <span>{companyEmail}</span>}
                        {companyStateCode && <span>State: {companyStateCode}</span>}
                      </div>
                    )}
                  </div>
                </div>

                <div className="tpv-doc-title-box">
                  <div className={`tpv-doc-badge ${metricClass}`}>
                    {docTitle}
                  </div>
                  <div className="tpv-doc-no">{transaction.id}</div>
                  <div className="tpv-doc-date">Date: {readableDate}</div>
                  {statusText && (
                    <div className={`tpv-doc-stamp ${statusStampClass}`}>
                      {statusText}
                    </div>
                  )}
                </div>
              </div>

              {/* Party Meta Section */}
              <div className="tpv-doc-parties">
                <div className="tpv-party-box">
                  <div className="tpv-party-label">
                    {isSales ? 'Billed To' : 'Paid To'}
                  </div>
                  <div className="tpv-party-name">{transaction.party}</div>
                  {isSales && matchedRecord?.customerGstin && (
                    <div className="tpv-party-sub">
                      GSTIN: {matchedRecord.customerGstin}
                    </div>
                  )}
                  <div className="tpv-party-sub">
                    Category: {transaction.category}
                  </div>
                </div>

                <div className="tpv-party-box">
                  <div className="tpv-party-label">Payment &amp; Reference</div>
                  <div className="tpv-party-kv">
                    <span>Mode</span>
                    <strong>{transaction.paymentMode}</strong>
                  </div>
                  <div className="tpv-party-kv">
                    <span>Store</span>
                    <strong>{branchName}</strong>
                  </div>
                  {!isSales && matchedRecord?.reference && (
                    <div className="tpv-party-kv">
                      <span>Reference</span>
                      <strong>{matchedRecord.reference}</strong>
                    </div>
                  )}
                  {!isSales && matchedRecord?.submittedBy && (
                    <div className="tpv-party-kv">
                      <span>Submitted By</span>
                      <strong>{matchedRecord.submittedBy}</strong>
                    </div>
                  )}
                  {isSales && companyUpi && (
                    <div className="tpv-party-kv">
                      <span>UPI ID</span>
                      <strong>{companyUpi}</strong>
                    </div>
                  )}
                </div>
              </div>

              {/* Items / Particulars Table */}
              <div className="tpv-doc-table-wrap">
                <table className="tpv-doc-table">
                  <thead>
                    <tr>
                      <th style={{ width: '36px' }}>#</th>
                      <th>{isSales ? 'Item / Particulars' : 'Expense Particulars'}</th>
                      {lineItems ? (
                        <>
                          <th className="is-right">Qty</th>
                          <th className="is-right">Rate</th>
                          <th className="is-right">Disc %</th>
                          <th className="is-right">GST %</th>
                        </>
                      ) : (
                        <th className="is-right">Qty</th>
                      )}
                      <th className="is-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lineItems ? (
                      lineItems.map((it, idx) => (
                        <tr key={`${it.productId || idx}-${idx}`}>
                          <td>{idx + 1}</td>
                          <td>
                            <div className="tpv-item-name">{it.name}</div>
                            {it.hsnCode && (
                              <div className="tpv-item-sub">
                                HSN: {it.hsnCode}
                              </div>
                            )}
                          </td>
                          <td className="is-right">
                            {it.qty} {it.unit || ''}
                          </td>
                          <td className="is-right">{formatAmountINR(it.rate)}</td>
                          <td className="is-right">{it.discountPct || 0}%</td>
                          <td className="is-right">
                            {it.effGstPct ?? it.gstPct ?? 0}%
                          </td>
                          <td className="is-right is-strong">
                            {formatAmountINR(it.totalAmount)}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td>1</td>
                        <td>
                          <div className="tpv-item-name">
                            {!isSales && matchedRecord?.title
                              ? matchedRecord.title
                              : transaction.category}
                          </div>
                          <div className="tpv-item-sub">
                            {hasSalesBreakdown
                              ? 'Consolidated sales invoice line item'
                              : isSales
                              ? `${transaction.party} • Recorded sales entry`
                              : `${transaction.category} • ${transaction.party}`}
                          </div>
                        </td>
                        <td className="is-right">1</td>
                        <td className="is-right is-strong">
                          {formatAmountINR(
                            hasSalesBreakdown ? subtotal : displayTotal
                          )}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Amount in Words + Totals Box */}
              <div className="tpv-doc-summary-grid">
                <div className="tpv-words-box">
                  <div className="tpv-words-label">Amount in Words</div>
                  <div className="tpv-words-value">
                    {amountToINRWords(hasSalesBreakdown ? billTotal : displayTotal)}
                  </div>
                </div>

                <div className="tpv-totals-box">
                  {hasSalesBreakdown ? (
                    <>
                      <div className="tpv-total-row">
                        <span>Taxable Subtotal</span>
                        <strong>{formatAmountINR(subtotal)}</strong>
                      </div>
                      {igstAmount > 0 ? (
                        <div className="tpv-total-row">
                          <span>IGST</span>
                          <strong>{formatAmountINR(igstAmount)}</strong>
                        </div>
                      ) : (
                        <>
                          <div className="tpv-total-row">
                            <span>CGST</span>
                            <strong>{formatAmountINR(cgstAmount)}</strong>
                          </div>
                          <div className="tpv-total-row">
                            <span>SGST</span>
                            <strong>{formatAmountINR(sgstAmount)}</strong>
                          </div>
                        </>
                      )}
                      <div className="tpv-total-row is-grand">
                        <span>Grand Total</span>
                        <strong>{formatAmountINR(billTotal)}</strong>
                      </div>
                      <div className="tpv-total-row">
                        <span>Paid Amount</span>
                        <strong>{formatAmountINR(paidAmount)}</strong>
                      </div>
                      {balanceDue > 0 && (
                        <div className="tpv-total-row is-due">
                          <span>Balance Due</span>
                          <strong>{formatAmountINR(balanceDue)}</strong>
                        </div>
                      )}
                    </>
                  ) : (
                    <>
                      <div className="tpv-total-row">
                        <span>{isSales ? 'Bill Amount' : 'Voucher Amount'}</span>
                        <strong>{formatAmountINR(displayTotal)}</strong>
                      </div>
                      <div className="tpv-total-row is-grand">
                        <span>Total Amount</span>
                        <strong>{formatAmountINR(displayTotal)}</strong>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Footer & Signature */}
              <div className="tpv-doc-footer">
                <div className="tpv-terms-box">
                  <div className="tpv-terms-label">
                    {isSales ? 'Terms & Conditions' : 'Declaration'}
                  </div>
                  <p className="tpv-terms-text">
                    {isSales
                      ? invoiceFooter
                      : 'Certified that the above operating expense was incurred for authorized business purposes.'}
                  </p>
                </div>

                <div className="tpv-sign-box">
                  <div className="tpv-sign-for">For {companyName}</div>
                  <div className="tpv-sign-line" />
                  <div className="tpv-sign-label">Authorized Signatory</div>
                </div>
              </div>

              <div className="tpv-doc-generated">
                This is a computer-generated {docTypePill.toLowerCase()} preview •{' '}
                {transaction.id}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
