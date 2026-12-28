import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  X,
  Calendar as CalendarIcon,
} from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import { getCalendarEntriesForBranch } from '../../data/calendarData';
import TransactionBillPreviewModal from '../common/TransactionBillPreviewModal';
import './CalendarView.css';

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const SHORT_MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const WEEKDAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

function formatAmountINR(value) {
  const num = Number(value) || 0;
  return `₹ ${num.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function toDateKey(year, monthIndex, day) {
  const mm = String(monthIndex + 1).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return `${year}-${mm}-${dd}`;
}

function toMonthValue(year, monthIndex) {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}`;
}

function parseMonthValue(value) {
  const match = /^(\d{4})-(\d{2})$/.exec(String(value || ''));
  if (!match) return null;
  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;
  if (!Number.isFinite(year) || monthIndex < 0 || monthIndex > 11) return null;
  return { year, monthIndex };
}

function formatReadableDate(dateKey) {
  const [y, m, d] = String(dateKey).split('-').map(Number);
  if (!y || !m || !d) return dateKey;
  return `${d} ${MONTH_NAMES[m - 1]} ${y}`;
}

export default function CalendarView({
  embedded = false,
  month,
  onMonthChange,
}) {
  const navigate = useNavigate();
  const {
    selectedBranch,
    getBranchName,
    salesBills = [],
    expenses = [],
    companySettings = {},
  } = useErp();

  const today = useMemo(() => new Date(), []);
  const todayKey = useMemo(
    () => toDateKey(today.getFullYear(), today.getMonth(), today.getDate()),
    [today]
  );

  const initialMonth = parseMonthValue(month);
  const [period, setPeriod] = useState('month'); // 'month' | 'year'
  const [metric, setMetric] = useState('sales'); // 'sales' | 'costs'
  const [currentYear, setCurrentYear] = useState(
    () => initialMonth?.year ?? today.getFullYear()
  );
  const [currentMonth, setCurrentMonth] = useState(
    () => initialMonth?.monthIndex ?? today.getMonth()
  ); // 0-indexed
  const [selectedDateKey, setSelectedDateKey] = useState(null);
  const [selectedTransaction, setSelectedTransaction] = useState(null);

  // Sync with externally controlled month (e.g. Dashboard month picker)
  useEffect(() => {
    const parsed = parseMonthValue(month);
    if (!parsed) return;
    setCurrentYear(parsed.year);
    setCurrentMonth(parsed.monthIndex);
  }, [month]);

  const branchData = useMemo(
    () => getCalendarEntriesForBranch(selectedBranch),
    [selectedBranch]
  );

  // Close detail view / drawer on Escape key
  useEffect(() => {
    if (!selectedDateKey) return undefined;
    const handleKeyDown = (e) => {
      if (e.key !== 'Escape') return;
      if (selectedTransaction) {
        setSelectedTransaction(null);
      } else {
        setSelectedDateKey(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedDateKey, selectedTransaction]);

  // Clear open drawer if branch/metric/period changes
  useEffect(() => {
    setSelectedTransaction(null);
    setSelectedDateKey(null);
  }, [selectedBranch, metric, period, currentYear, currentMonth]);

  const closeDrawer = () => {
    setSelectedTransaction(null);
    setSelectedDateKey(null);
  };

  const handleStepDate = (delta) => {
    if (period === 'year') {
      setCurrentYear((y) => y + delta);
      return;
    }
    const next = new Date(currentYear, currentMonth + delta, 1);
    const nextYear = next.getFullYear();
    const nextMonth = next.getMonth();
    setCurrentYear(nextYear);
    setCurrentMonth(nextMonth);
    if (typeof onMonthChange === 'function') {
      onMonthChange(toMonthValue(nextYear, nextMonth));
    }
  };

  // Monthly totals for Year View
  const yearMonths = useMemo(() => {
    return SHORT_MONTH_NAMES.map((label, monthIdx) => {
      const prefix = `${currentYear}-${String(monthIdx + 1).padStart(2, '0')}-`;
      let total = 0;
      let txnCount = 0;

      Object.entries(branchData).forEach(([dateKey, dayObj]) => {
        if (!dateKey.startsWith(prefix)) return;
        const list = Array.isArray(dayObj?.[metric]) ? dayObj[metric] : [];
        txnCount += list.length;
        total += list.reduce((sum, tx) => sum + Number(tx.amount || 0), 0);
      });

      return {
        monthIdx,
        label,
        fullName: MONTH_NAMES[monthIdx],
        total: Number(total.toFixed(2)),
        txnCount,
      };
    });
  }, [branchData, currentYear, metric]);

  // Day cells for Month View (Monday-first 7-column grid)
  const monthGridCells = useMemo(() => {
    const firstDay = new Date(currentYear, currentMonth, 1);
    const leadingBlanks = (firstDay.getDay() + 6) % 7; // Mon=0 ... Sun=6
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

    const cells = [];
    for (let i = 0; i < leadingBlanks; i += 1) {
      cells.push({ kind: 'blank', key: `blank-start-${i}` });
    }

    for (let day = 1; day <= daysInMonth; day += 1) {
      const dateKey = toDateKey(currentYear, currentMonth, day);
      const txns = Array.isArray(branchData[dateKey]?.[metric])
        ? branchData[dateKey][metric]
        : [];
      const total = Number(
        txns.reduce((sum, tx) => sum + Number(tx.amount || 0), 0).toFixed(2)
      );
      cells.push({
        kind: 'day',
        key: dateKey,
        day,
        dateKey,
        txns,
        total,
        isToday: dateKey === todayKey,
      });
    }

    // Pad trailing cells to complete the final week row cleanly
    const remainder = cells.length % 7;
    if (remainder !== 0) {
      const trailing = 7 - remainder;
      for (let i = 0; i < trailing; i += 1) {
        cells.push({ kind: 'blank', key: `blank-end-${i}` });
      }
    }

    return cells;
  }, [branchData, currentYear, currentMonth, metric, todayKey]);

  // Bottom KPI Summary (Total, Highest, Lowest non-zero)
  const kpiSummary = useMemo(() => {
    const activeEntries =
      period === 'year'
        ? yearMonths
            .filter((m) => m.total > 0)
            .map((m) => ({ amount: m.total, label: `${m.fullName} ${currentYear}` }))
        : monthGridCells
            .filter((c) => c.kind === 'day' && c.total > 0)
            .map((c) => ({
              amount: c.total,
              label: `${c.day} ${SHORT_MONTH_NAMES[currentMonth]} ${currentYear}`,
            }));

    const total = Number(
      activeEntries.reduce((sum, item) => sum + item.amount, 0).toFixed(2)
    );

    if (activeEntries.length === 0) {
      return {
        total: 0,
        highest: { amount: 0, label: '' },
        lowest: { amount: 0, label: '' },
      };
    }

    let highest = activeEntries[0];
    let lowest = activeEntries[0];
    activeEntries.forEach((entry) => {
      if (entry.amount > highest.amount) highest = entry;
      if (entry.amount < lowest.amount) lowest = entry;
    });

    return { total, highest, lowest };
  }, [period, yearMonths, monthGridCells, currentMonth, currentYear]);

  const selectedDayTransactions = useMemo(() => {
    if (!selectedDateKey) return [];
    const list = branchData[selectedDateKey]?.[metric];
    return Array.isArray(list) ? list : [];
  }, [selectedDateKey, branchData, metric]);

  const selectedDayTotal = useMemo(
    () =>
      Number(
        selectedDayTransactions
          .reduce((sum, tx) => sum + Number(tx.amount || 0), 0)
          .toFixed(2)
      ),
    [selectedDayTransactions]
  );

  const matchedErpRecord = useMemo(() => {
    if (!selectedTransaction) return null;
    if (metric === 'sales') {
      return salesBills.find((bill) => bill.id === selectedTransaction.id) || null;
    }
    return expenses.find((exp) => exp.id === selectedTransaction.id) || null;
  }, [selectedTransaction, metric, salesBills, expenses]);

  const isSales = metric === 'sales';
  const metricClass = isSales ? 'is-sales' : 'is-costs';
  const metricLabel = isSales ? 'Sales / Income' : 'Costs / Expenses';
  const totalLabel = isSales ? 'Total Sales' : 'Total Costs';
  const dateNavLabel =
    period === 'year'
      ? String(currentYear)
      : `${MONTH_NAMES[currentMonth]} ${currentYear}`;

  return (
    <div className={embedded ? 'cv-embedded' : 'cv-page'}>
      {/* Page Header */}
      {!embedded && (
        <div className="cv-header">
          <div className="cv-header-left">
            <button
              type="button"
              className="cv-back-btn"
              onClick={() => navigate(-1)}
            >
              <ChevronLeft size={15} />
              <span>Back</span>
            </button>

            <div className="cv-title-group">
              <div className="cv-title-row">
                <h1 className="cv-title">Calendar View</h1>
                <span className="cv-branch-pill">
                  {getBranchName(selectedBranch)}
                </span>
              </div>
              <p className="cv-subtitle">
                Track daily and monthly cash-flow totals for sales income and operating costs.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Top Controls Bar */}
      <div className="cv-controls-card">
        <div className="cv-toggles-group">
          {/* Period Toggle */}
          <div className="cv-seg" role="group" aria-label="Calendar period">
            <button
              type="button"
              className={`cv-seg-btn${period === 'month' ? ' is-active' : ''}`}
              onClick={() => setPeriod('month')}
            >
              Month
            </button>
            <button
              type="button"
              className={`cv-seg-btn${period === 'year' ? ' is-active' : ''}`}
              onClick={() => setPeriod('year')}
            >
              Year
            </button>
          </div>

          {/* Metric Toggle */}
          <div className="cv-seg" role="group" aria-label="Financial metric">
            <button
              type="button"
              className={`cv-seg-btn${isSales ? ' is-active is-sales' : ''}`}
              onClick={() => setMetric('sales')}
            >
              Sales / Income
            </button>
            <button
              type="button"
              className={`cv-seg-btn${!isSales ? ' is-active is-costs' : ''}`}
              onClick={() => setMetric('costs')}
            >
              Costs / Expenses
            </button>
          </div>
        </div>

        {/* Date Navigation */}
        <div className="cv-date-nav">
          <button
            type="button"
            className="cv-nav-arrow"
            onClick={() => handleStepDate(-1)}
            aria-label={period === 'year' ? 'Previous year' : 'Previous month'}
          >
            <ChevronLeft size={16} />
          </button>
          <span className="cv-date-label">{dateNavLabel}</span>
          <button
            type="button"
            className="cv-nav-arrow"
            onClick={() => handleStepDate(1)}
            aria-label={period === 'year' ? 'Next year' : 'Next month'}
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Main Calendar Grid */}
      <div className="cv-grid-card">
        {period === 'year' ? (
          <div className="cv-year-grid">
            {yearMonths.map((m) => {
              const isCurrentMonth =
                currentYear === today.getFullYear() &&
                m.monthIdx === today.getMonth();
              const hasValue = m.total > 0;
              return (
                <button
                  type="button"
                  key={m.label}
                  className={`cv-month-card${isCurrentMonth ? ' is-current' : ''}`}
                  onClick={() => {
                    setCurrentMonth(m.monthIdx);
                    setPeriod('month');
                    if (typeof onMonthChange === 'function') {
                      onMonthChange(toMonthValue(currentYear, m.monthIdx));
                    }
                  }}
                >
                  <div className="cv-month-card-head">
                    <span className="cv-month-name">{m.label}</span>
                    {isCurrentMonth && (
                      <span className="cv-month-badge">Current</span>
                    )}
                  </div>

                  <div>
                    <div
                      className={`cv-month-amount${
                        hasValue ? ` has-value ${metricClass}` : ''
                      }`}
                    >
                      {formatAmountINR(m.total)}
                    </div>
                    <div className="cv-month-count">
                      {m.txnCount === 0
                        ? 'No entries'
                        : `${m.txnCount} ${m.txnCount === 1 ? 'entry' : 'entries'}`}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <>
            <div className="cv-weekdays-row">
              {WEEKDAYS.map((wd) => (
                <div key={wd} className="cv-weekday-cell">
                  {wd}
                </div>
              ))}
            </div>

            <div
              className="cv-month-grid"
              style={{ '--cv-week-rows': Math.max(1, Math.ceil(monthGridCells.length / 7)) }}
            >
              {monthGridCells.map((cell) => {
                if (cell.kind === 'blank') {
                  return <div key={cell.key} className="cv-day-cell is-empty" />;
                }

                const hasActivity = cell.total > 0;

                if (!hasActivity) {
                  return (
                    <div
                      key={cell.key}
                      className={`cv-day-cell${cell.isToday ? ' is-today' : ''}`}
                    >
                      <div className="cv-day-top">
                        <span className="cv-day-num">{cell.day}</span>
                      </div>
                      <div className="cv-day-amount is-zero">₹ 0.00</div>
                    </div>
                  );
                }

                return (
                  <button
                    type="button"
                    key={cell.key}
                    className={`cv-day-cell is-clickable ${metricClass}${
                      cell.isToday ? ' is-today' : ''
                    }`}
                    onClick={() => setSelectedDateKey(cell.dateKey)}
                  >
                    <div className="cv-day-top">
                      <span className="cv-day-num">{cell.day}</span>
                      <span className="cv-day-txn-count">
                        {cell.txns.length}
                      </span>
                    </div>
                    <div className={`cv-day-amount ${metricClass}`}>
                      {formatAmountINR(cell.total)}
                    </div>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Bottom KPI Summary Card */}
      <div className="cv-summary-card">
        <div className="cv-kpi-block">
          <div className="cv-kpi-label-row">
            <CalendarIcon size={13} />
            <span>{totalLabel}</span>
          </div>
          <div className={`cv-kpi-value ${metricClass}`}>
            {formatAmountINR(kpiSummary.total)}
          </div>
          <div className="cv-kpi-sub">
            {period === 'year'
              ? `Aggregated across ${currentYear}`
              : `Aggregated for ${MONTH_NAMES[currentMonth]} ${currentYear}`}
          </div>
        </div>

        <div className="cv-kpi-block">
          <div className="cv-kpi-label-row">
            <span className="cv-dot is-orange" />
            <span>Highest</span>
          </div>
          <div className="cv-kpi-value">
            {formatAmountINR(kpiSummary.highest.amount)}
          </div>
          <div className="cv-kpi-sub">
            {kpiSummary.highest.amount > 0
              ? kpiSummary.highest.label
              : 'No recorded activity'}
          </div>
        </div>

        <div className="cv-kpi-block">
          <div className="cv-kpi-label-row">
            <span className="cv-dot is-blue" />
            <span>Lowest</span>
          </div>
          <div className="cv-kpi-value">
            {formatAmountINR(kpiSummary.lowest.amount)}
          </div>
          <div className="cv-kpi-sub">
            {kpiSummary.lowest.amount > 0
              ? kpiSummary.lowest.label
              : 'No non-zero activity'}
          </div>
        </div>
      </div>

      {/* Slide-over Day Transactions Drawer */}
      {selectedDateKey && (
        <div
          className="cv-drawer-backdrop"
          onClick={closeDrawer}
        >
          <aside
            className="cv-drawer"
            role="dialog"
            aria-modal="true"
            aria-label={`Transactions for ${formatReadableDate(selectedDateKey)}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="cv-drawer-head">
              <div>
                <h2 className="cv-drawer-title">
                  {formatReadableDate(selectedDateKey)}
                </h2>
                <div className="cv-drawer-sub">
                  <span className={`cv-drawer-metric-badge ${metricClass}`}>
                    {metricLabel}
                  </span>
                  <span>
                    {selectedDayTransactions.length}{' '}
                    {selectedDayTransactions.length === 1
                      ? 'transaction'
                      : 'transactions'}
                  </span>
                </div>
              </div>
              <button
                type="button"
                className="cv-drawer-close"
                onClick={closeDrawer}
                aria-label="Close transaction drawer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="cv-drawer-body">
              {selectedDayTransactions.map((tx) => (
                <div key={tx.id} className="cv-txn-card">
                  <div className="cv-txn-top">
                    <span className="cv-txn-id">{tx.id}</span>
                    <span className={`cv-txn-amount ${metricClass}`}>
                      {formatAmountINR(tx.amount)}
                    </span>
                  </div>
                  <div className="cv-txn-party">{tx.party}</div>
                  <div className="cv-txn-meta">
                    <div className="cv-txn-meta-left">
                      <span>{tx.category}</span>
                      <span className="cv-mode-chip">{tx.paymentMode}</span>
                    </div>
                    <button
                      type="button"
                      className="cv-txn-view-btn"
                      onClick={() => setSelectedTransaction(tx)}
                      aria-label={`View details and bill preview for ${tx.id}`}
                    >
                      <Eye size={13} />
                      <span>View</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="cv-drawer-foot">
              <span className="cv-drawer-foot-label">
                Daily {totalLabel}
              </span>
              <span className={`cv-drawer-foot-total ${metricClass}`}>
                {formatAmountINR(selectedDayTotal)}
              </span>
            </div>
          </aside>
        </div>
      )}

      {/* Transaction Details & PDF Bill Preview Modal */}
      {selectedTransaction && selectedDateKey && (
        <TransactionBillPreviewModal
          transaction={selectedTransaction}
          readableDate={formatReadableDate(selectedDateKey)}
          metric={metric}
          branchName={getBranchName(selectedBranch)}
          matchedRecord={matchedErpRecord}
          companySettings={companySettings}
          onClose={() => setSelectedTransaction(null)}
        />
      )}
    </div>
  );
}
