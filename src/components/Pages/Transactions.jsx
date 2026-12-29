import React, { useEffect, useMemo, useState } from 'react';
import {
  Banknote,
  CheckCircle2,
  Eye,
  Landmark,
  Receipt,
  Search,
  Smartphone,
  X,
} from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import StatusBadge from '../common/StatusBadge';
import TransactionTabs from '../common/TransactionTabs';
import TransactionBillPreviewModal from '../common/TransactionBillPreviewModal';
import './Transactions.css';

const MODE_META = {
  UPI: {
    key: 'UPI',
    title: 'UPI Payments',
    subtitle: 'UPI / QR sales bills received',
    icon: Smartphone,
    toneClass: 'is-upi',
  },
  Cash: {
    key: 'Cash',
    title: 'Cash Payments',
    subtitle: 'Cash & COD sales bills received',
    icon: Banknote,
    toneClass: 'is-cash',
  },
  Bank: {
    key: 'Bank',
    title: 'Bank Payments',
    subtitle: 'Bank Transfer, Card & Cheque sales bills received',
    icon: Landmark,
    toneClass: 'is-bank',
  },
};

function getPaidAmount(bill) {
  const total = Number(bill?.totalAmount || 0);
  if (bill?.paidAmount !== undefined && bill?.paidAmount !== null) {
    return Number(bill.paidAmount);
  }
  return String(bill?.status || '').toLowerCase() === 'paid' ? total : 0;
}

function categorizePaymentMode(bill) {
  const mode = String(bill?.paymentMethod || '').trim().toLowerCase();
  const paid = getPaidAmount(bill);

  // Exclude unpaid credit bills where no payment has been received yet
  if (mode === 'credit' && paid <= 0) return null;
  if (String(bill?.status || '').toLowerCase() === 'unpaid' && paid <= 0) return null;

  if (
    mode.includes('upi') ||
    mode.includes('gpay') ||
    mode.includes('phonepe') ||
    mode.includes('paytm')
  ) {
    return 'UPI';
  }
  if (mode.includes('cash') || mode.includes('cod')) {
    return 'Cash';
  }
  if (
    mode.includes('bank') ||
    mode.includes('card') ||
    mode.includes('cheque') ||
    mode.includes('neft') ||
    mode.includes('rtgs') ||
    mode.includes('imps') ||
    mode.includes('transfer') ||
    mode.includes('online')
  ) {
    return 'Bank';
  }
  return null;
}

function formatReadableDate(dateStr) {
  if (!dateStr) return '—';
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export default function Transactions({ mode = 'UPI' }) {
  const { salesBills, filterByBranch, getBranchName, companySettings } = useErp();

  const [searchQuery, setSearchQuery] = useState('');
  const [viewingBill, setViewingBill] = useState(null);

  const activeMeta = MODE_META[mode] || MODE_META.UPI;
  const ActiveIcon = activeMeta.icon;

  // Clear search when switching between UPI / Cash / Bank tabs
  useEffect(() => {
    setSearchQuery('');
    setViewingBill(null);
  }, [activeMeta.key]);

  useEffect(() => {
    if (!viewingBill) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setViewingBill(null);
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [viewingBill]);

  const scopedBills = useMemo(
    () => filterByBranch(salesBills),
    [salesBills, filterByBranch]
  );

  const { modeBills, unpaidExcludedCount } = useMemo(() => {
    const matched = [];
    let unpaidCount = 0;

    scopedBills.forEach((bill) => {
      const bucket = categorizePaymentMode(bill);
      if (!bucket) {
        unpaidCount += 1;
        return;
      }
      if (bucket === activeMeta.key) {
        matched.push(bill);
      }
    });

    return {
      modeBills: matched,
      unpaidExcludedCount: unpaidCount,
    };
  }, [scopedBills, activeMeta.key]);

  const filteredBills = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return modeBills;
    return modeBills.filter((bill) => {
      const hay = `${bill.id} ${bill.customerName || ''} ${bill.customerGstin || ''} ${bill.paymentMethod || ''} ${bill.date || ''}`.toLowerCase();
      return hay.includes(q);
    });
  }, [modeBills, searchQuery]);

  const { totalBilled, totalReceived, totalPending } = useMemo(() => {
    return filteredBills.reduce(
      (acc, bill) => {
        const billed = Number(bill.totalAmount || 0);
        const received = getPaidAmount(bill);
        return {
          totalBilled: acc.totalBilled + billed,
          totalReceived: acc.totalReceived + received,
          totalPending: acc.totalPending + Math.max(0, billed - received),
        };
      },
      { totalBilled: 0, totalReceived: 0, totalPending: 0 }
    );
  }, [filteredBills]);

  const collectionPct =
    totalBilled > 0 ? Math.min(100, Math.round((totalReceived / totalBilled) * 100)) : 0;

  return (
    <div className="txn-page">
      {/* Separate Section Tabs (UPI / Cash / Bank) — matches Sales & Billing */}
      <TransactionTabs />

      {/* Compact Section Header & Search */}
      <div className="txn-header">
        <div className="txn-header-left">
          <span className={`txn-mode-icon ${activeMeta.toneClass}`}>
            <ActiveIcon size={16} />
          </span>
          <div>
            <div className="txn-title-row">
              <h1 className="txn-title">{activeMeta.title}</h1>
              <span className="pos-badge badge-slate">
                {filteredBills.length}{' '}
                {filteredBills.length === 1 ? 'Invoice' : 'Invoices'}
              </span>
            </div>
            <p className="txn-subtitle">{activeMeta.subtitle}</p>
          </div>
        </div>

        <div className="txn-header-right">
          <div className="txn-search-wrap">
            <Search size={14} className="txn-search-icon" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search invoice, customer, GSTIN..."
              className="pos-input txn-search-input"
              aria-label={`Search ${activeMeta.label} transactions`}
            />
            {searchQuery && (
              <button
                type="button"
                className="txn-search-clear"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
              >
                <X size={13} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Received & Billed KPI Cards */}
      <div className="txn-kpi-grid">
        <div className="txn-kpi-card is-received">
          <div className="txn-kpi-top">
            <span className="txn-kpi-label">Total Received</span>
            <span className="txn-kpi-icon is-received">
              <CheckCircle2 size={16} />
            </span>
          </div>
          <div className="txn-kpi-value is-received tabular-nums">
            {formatINR(totalReceived)}
          </div>
          <div className="txn-kpi-note tabular-nums">
            {collectionPct}% collected across {filteredBills.length}{' '}
            {filteredBills.length === 1 ? 'invoice' : 'invoices'}
          </div>
        </div>

        <div className="txn-kpi-card is-billed">
          <div className="txn-kpi-top">
            <span className="txn-kpi-label">Total Billed</span>
            <span className="txn-kpi-icon is-billed">
              <Receipt size={16} />
            </span>
          </div>
          <div className="txn-kpi-value tabular-nums">
            {formatINR(totalBilled)}
          </div>
          <div className="txn-kpi-note tabular-nums">
            {filteredBills.length === 0
              ? 'No invoices in this view'
              : totalPending > 0
              ? `Pending balance: ${formatINR(totalPending)}`
              : 'All invoices fully settled'}
          </div>
        </div>
      </div>

      {/* Invoices Table Card */}
      <div className="pos-card txn-table-card">
        <div className="txn-table-scroll">
          <table className="pos-table txn-table">
            <thead>
              <tr>
                <th>Invoice No</th>
                <th>Date</th>
                <th>Customer</th>
                <th>Mode</th>
                <th className="txn-th-right">Bill Amount</th>
                <th className="txn-th-right">Received</th>
                <th className="txn-th-center">Status</th>
                <th className="txn-th-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredBills.length === 0 ? (
                <tr>
                  <td colSpan={8} className="txn-empty-cell">
                    No {activeMeta.key} sales bills found
                    {searchQuery.trim() ? ` matching "${searchQuery.trim()}"` : ''}.
                  </td>
                </tr>
              ) : (
                filteredBills.map((bill) => (
                  <tr key={bill.id}>
                    <td className="txn-inv-cell tabular-nums">{bill.id}</td>
                    <td className="txn-date-cell tabular-nums">{bill.date}</td>
                    <td>
                      <div className="txn-cust-name">{bill.customerName}</div>
                      {bill.customerGstin && (
                        <div className="txn-cust-gst tabular-nums">
                          GSTIN: {bill.customerGstin}
                        </div>
                      )}
                    </td>
                    <td>
                      <span className="txn-mode-chip">
                        {bill.paymentMethod || activeMeta.key}
                      </span>
                    </td>
                    <td className="txn-td-right txn-amt-cell tabular-nums">
                      {formatINR(bill.totalAmount)}
                    </td>
                    <td className="txn-td-right txn-received-cell tabular-nums">
                      {formatINR(getPaidAmount(bill))}
                    </td>
                    <td className="txn-td-center">
                      <StatusBadge status={bill.status} />
                    </td>
                    <td className="txn-td-right">
                      <button
                        type="button"
                        className="pos-btn pos-btn-outline pos-btn-sm"
                        onClick={() => setViewingBill(bill)}
                      >
                        <Eye size={13} />
                        View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {unpaidExcludedCount > 0 && (
        <div className="txn-footnote">
          {unpaidExcludedCount} unpaid {unpaidExcludedCount === 1 ? 'bill' : 'bills'} with no payment received yet{' '}
          {unpaidExcludedCount === 1 ? 'is' : 'are'} excluded from received payment modes.
        </div>
      )}

      {/* Bill Details Preview Modal */}
      {viewingBill && (
        <TransactionBillPreviewModal
          transaction={{
            id: viewingBill.id,
            amount: viewingBill.totalAmount,
            party: viewingBill.customerName,
            category: 'Sales Invoice',
            paymentMode: viewingBill.paymentMethod || activeMeta.key,
          }}
          readableDate={formatReadableDate(viewingBill.date)}
          metric="sales"
          branchName={getBranchName(viewingBill.branchId)}
          matchedRecord={viewingBill}
          companySettings={companySettings}
          onClose={() => setViewingBill(null)}
        />
      )}
    </div>
  );
}
