import React, { useMemo, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { formatINR, useErp } from "../context/ErpContext";
import "./BusinessOverview.css";

const PERIOD_META = {
  month: {
    label: "This Month",
    range: "Dec 1, 2026 – Dec 31, 2026",
  },
  quarter: {
    label: "Quarterly",
    range: "Oct 1, 2026 – Dec 31, 2026",
  },
  half: {
    label: "Half-Yearly",
    range: "Jul 1, 2026 – Dec 31, 2026",
  },
  year: {
    label: "This Year",
    range: "Jan 1, 2026 – Dec 31, 2026",
  },
};

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const SEASONAL_FACTORS = [
  0.62, 0.66, 0.72, 0.7, 0.76, 0.81, 0.79, 0.85, 0.89, 0.93, 0.96, 1.0,
];

function getNiceYScale(values) {
  const peak = Math.max(...values, 0);
  if (peak <= 0) {
    return { maxVal: 50000, ticks: [10000, 20000, 30000, 40000, 50000] };
  }

  const rawStep = peak / 5;
  const magnitude = Math.pow(10, Math.floor(Math.log10(rawStep)));
  const normalized = rawStep / magnitude;

  let niceNormalized = 10;
  if (normalized <= 1) niceNormalized = 1;
  else if (normalized <= 2) niceNormalized = 2;
  else if (normalized <= 2.5) niceNormalized = 2.5;
  else if (normalized <= 5) niceNormalized = 5;

  const step = niceNormalized * magnitude;
  return {
    maxVal: step * 5,
    ticks: [1, 2, 3, 4, 5].map((n) => n * step),
  };
}

function formatAxisTick(val) {
  if (val >= 100000) {
    const lakhs = val / 100000;
    return `₹${Number.isInteger(lakhs) ? lakhs : lakhs.toFixed(1)}L`;
  }
  if (val >= 1000) {
    const thousands = val / 1000;
    return `₹${Number.isInteger(thousands) ? thousands : thousands.toFixed(1)}K`;
  }
  return `₹${Math.round(val)}`;
}

function LineAreaChart({ points }) {
  const [hoveredIndex, setHoveredIndex] = useState(null);

  const width = 920;
  const height = 220;
  const padLeft = 56;
  const padRight = 22;
  const padTop = 18;
  const padBottom = 30;
  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;

  const sales = points.map((p) => p.sales);
  const revenue = points.map((p) => p.revenue);
  const { maxVal, ticks } = useMemo(
    () => getNiceYScale([...sales, ...revenue]),
    [sales, revenue]
  );

  const denom = Math.max(points.length - 1, 1);
  const getX = (i) => padLeft + (i / denom) * chartW;
  const getY = (val) => padTop + chartH - (Math.max(0, val) / maxVal) * chartH;

  const toLinePath = (arr) =>
    arr.map((v, i) => `${i === 0 ? "M" : "L"} ${getX(i)} ${getY(v)}`).join(" ");

  const toAreaPath = (arr) =>
    `${toLinePath(arr)} L ${getX(arr.length - 1)} ${padTop + chartH} L ${getX(0)} ${padTop + chartH} Z`;

  const colWidth = points.length > 1 ? chartW / (points.length - 1) : chartW;
  const activePoint = hoveredIndex !== null ? points[hoveredIndex] : null;

  const tooltipLeftPct =
    hoveredIndex !== null ? (getX(hoveredIndex) / width) * 100 : 0;
  const tooltipTopPct =
    hoveredIndex !== null
      ? (Math.min(getY(sales[hoveredIndex]), getY(revenue[hoveredIndex])) /
          height) *
        100
      : 0;
  const alignRight =
    hoveredIndex !== null && hoveredIndex >= Math.ceil(points.length * 0.6);

  return (
    <div
      className="chart-body"
      onMouseLeave={() => setHoveredIndex(null)}
    >
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="overview-svg"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1a6cff" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#1a6cff" stopOpacity="0.01" />
          </linearGradient>
          <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8db8ff" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#8db8ff" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {/* Horizontal Grid Lines + Y Labels */}
        {ticks.map((tick) => {
          const y = getY(tick);
          return (
            <g key={tick}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke="#e5ecf6"
                strokeWidth="1"
              />
              <text
                x={padLeft - 8}
                y={y + 4}
                textAnchor="end"
                className="chart-axis-text"
              >
                {formatAxisTick(tick)}
              </text>
            </g>
          );
        })}

        {/* Vertical Grid Lines + X Labels */}
        {points.map((pt, i) => {
          const x = getX(i);
          return (
            <g key={pt.label}>
              <line
                x1={x}
                y1={padTop}
                x2={x}
                y2={padTop + chartH}
                stroke="#eef2f9"
                strokeWidth="1"
              />
              <text
                x={x}
                y={height - 6}
                textAnchor="middle"
                className="chart-axis-text"
              >
                {pt.label}
              </text>
            </g>
          );
        })}

        {/* Area Fills */}
        <path d={toAreaPath(sales)} fill="url(#salesGrad)" />
        <path d={toAreaPath(revenue)} fill="url(#revGrad)" />

        {/* Lines */}
        <path
          d={toLinePath(sales)}
          fill="none"
          stroke="#0f62fe"
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <path
          d={toLinePath(revenue)}
          fill="none"
          stroke="#7eb2ff"
          strokeWidth="1.8"
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {/* Active Hover Guideline */}
        {hoveredIndex !== null && (
          <line
            x1={getX(hoveredIndex)}
            y1={padTop}
            x2={getX(hoveredIndex)}
            y2={padTop + chartH}
            stroke="#94a3b8"
            strokeWidth="1"
            strokeDasharray="4 3"
          />
        )}

        {/* Data Dots */}
        {sales.map((v, i) => {
          const isHovered = hoveredIndex === i;
          return (
            <circle
              key={`s-${i}`}
              cx={getX(i)}
              cy={getY(v)}
              r={isHovered ? "5" : "3.5"}
              fill="#0f62fe"
              stroke="#ffffff"
              strokeWidth="1.5"
            />
          );
        })}
        {revenue.map((v, i) => {
          const isHovered = hoveredIndex === i;
          return (
            <circle
              key={`r-${i}`}
              cx={getX(i)}
              cy={getY(v)}
              r={isHovered ? "4.8" : "3.2"}
              fill="#7eb2ff"
              stroke="#ffffff"
              strokeWidth="1.5"
            />
          );
        })}

        {/* Hover Hit Columns for Smooth Point Selection */}
        {points.map((pt, i) => {
          const xCenter = getX(i);
          const xStart = i === 0 ? padLeft - 8 : xCenter - colWidth / 2;
          const xEnd =
            i === points.length - 1
              ? width - padRight + 8
              : xCenter + colWidth / 2;
          return (
            <rect
              key={`hit-${pt.label}`}
              x={xStart}
              y={padTop}
              width={Math.max(12, xEnd - xStart)}
              height={chartH}
              fill="transparent"
              className="chart-hit-col"
              onMouseEnter={() => setHoveredIndex(i)}
              onMouseMove={() => setHoveredIndex(i)}
            />
          );
        })}
      </svg>

      {activePoint && (
        <div
          className="chart-tooltip"
          style={{
            left: `${tooltipLeftPct}%`,
            top: `${Math.max(8, Math.min(tooltipTopPct, 68))}%`,
            transform: alignRight
              ? "translate(calc(-100% - 12px), -50%)"
              : "translate(12px, -50%)",
          }}
          role="status"
          aria-live="polite"
        >
          <div className="chart-tooltip-title">{activePoint.tooltipLabel}</div>
          <div className="chart-tooltip-row">
            <span className="chart-tooltip-label">
              <i className="dot dot-sales" />
              Sales
            </span>
            <span className="chart-tooltip-val">
              {formatINR(activePoint.sales)}
            </span>
          </div>
          <div className="chart-tooltip-row">
            <span className="chart-tooltip-label">
              <i className="dot dot-revenue" />
              Revenue
            </span>
            <span className="chart-tooltip-val">
              {formatINR(activePoint.revenue)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

export default function BusinessOverviewView({ onBack }) {
  const erp = useErp();
  const [period, setPeriod] = useState("month");

  const storeName = erp?.branches?.[0]?.name || erp?.companySettings?.companyName || "Main Store";
  const employees = erp?.employees || [];
  const products = erp?.products || [];
  const salesBills = erp?.salesBills || [];
  const customers = erp?.customers || [];

  const scopedEmployees = employees;

  const stockSummary = useMemo(() => {
    const stockValue = products.reduce(
      (sum, p) =>
        sum + (Number(p.purchasedPrice) || 0) * (Number(p.qty) || 0),
      0
    );
    const stockUnits = products.reduce(
      (sum, p) => sum + (Number(p.qty) || 0),
      0
    );

    return { stockValue, stockUnits };
  }, [products]);

  const combinedSalesRecords = useMemo(() => {
    const map = new Map();
    const totalBillSales = salesBills.reduce(
      (s, b) => s + (Number(b.totalAmount) || 0),
      0
    );
    const totalBillMargin = salesBills.reduce(
      (s, b) => s + (Number(b.marginGained) || 0),
      0
    );
    const defaultMarginRate =
      totalBillSales > 0 ? totalBillMargin / totalBillSales : 0.131;

    salesBills.forEach((bill) => {
      map.set(bill.id, {
        id: bill.id,
        date: bill.date || "2026-12-01",
        sales: Number(bill.totalAmount) || 0,
        revenue: Number(bill.subtotal) || 0,
        margin: Number(bill.marginGained) || 0,
      });
    });

    customers.forEach((cust) => {
      (cust.salesHistory || []).forEach((item) => {
        if (!item.refId || map.has(item.refId)) return;
        const total = Number(item.totalAmount) || 0;
        const taxable =
          item.rate && item.qty
            ? Math.round(Number(item.rate) * Number(item.qty) * 100) / 100
            : Math.round((total - (Number(item.taxAmount) || 0)) * 100) / 100;
        map.set(item.refId, {
          id: item.refId,
          date: item.date || "2026-12-01",
          sales: total,
          revenue: Math.max(0, taxable),
          margin: Math.round(total * defaultMarginRate * 100) / 100,
        });
      });
    });

    return Array.from(map.values());
  }, [salesBills, customers]);

  const overviewData = useMemo(() => {
    const decRecords = combinedSalesRecords.filter((r) =>
      r.date.startsWith("2026-12")
    );
    const decSalesTotal = decRecords.reduce((s, r) => s + r.sales, 0);
    const decRevTotal = decRecords.reduce((s, r) => s + r.revenue, 0);
    const decMarginTotal = decRecords.reduce((s, r) => s + r.margin, 0);
    const marginRate = decSalesTotal > 0 ? decMarginTotal / decSalesTotal : 0.131;

    const buildMonthPoints = () => {
      const buckets = [
        { label: "Dec 1–3", tooltipLabel: "Dec 1 – Dec 3, 2026", start: "2026-12-01", end: "2026-12-03" },
        { label: "Dec 4–6", tooltipLabel: "Dec 4 – Dec 6, 2026", start: "2026-12-04", end: "2026-12-06" },
        { label: "Dec 7–9", tooltipLabel: "Dec 7 – Dec 9, 2026", start: "2026-12-07", end: "2026-12-09" },
        { label: "Dec 10–12", tooltipLabel: "Dec 10 – Dec 12, 2026", start: "2026-12-10", end: "2026-12-12" },
        { label: "Dec 13–15", tooltipLabel: "Dec 13 – Dec 15, 2026", start: "2026-12-13", end: "2026-12-15" },
        { label: "Dec 16–18", tooltipLabel: "Dec 16 – Dec 18, 2026", start: "2026-12-16", end: "2026-12-31" },
      ];

      return buckets.map((b) => {
        const rows = decRecords.filter(
          (r) => r.date >= b.start && r.date <= b.end
        );
        return {
          label: b.label,
          tooltipLabel: b.tooltipLabel,
          sales: Math.round(rows.reduce((s, r) => s + r.sales, 0) * 100) / 100,
          revenue:
            Math.round(rows.reduce((s, r) => s + r.revenue, 0) * 100) / 100,
          margin:
            Math.round(rows.reduce((s, r) => s + r.margin, 0) * 100) / 100,
          count: rows.length,
        };
      });
    };

    const getMonthlyTotals = (monthIndex) => {
      const monthStr = `2026-${String(monthIndex + 1).padStart(2, "0")}`;
      const actual = combinedSalesRecords.filter((r) =>
        r.date.startsWith(monthStr)
      );
      const actualSales = actual.reduce((s, r) => s + r.sales, 0);
      const actualRev = actual.reduce((s, r) => s + r.revenue, 0);
      const actualMargin = actual.reduce((s, r) => s + r.margin, 0);

      if (monthIndex === 11) {
        return {
          sales: Math.round(actualSales * 100) / 100,
          revenue: Math.round(actualRev * 100) / 100,
          margin: Math.round(actualMargin * 100) / 100,
          count: actual.length,
        };
      }

      const factor = SEASONAL_FACTORS[monthIndex];
      const baseSales = decSalesTotal > 0 ? decSalesTotal : 48000;
      const baseRev = decRevTotal > 0 ? decRevTotal : 40500;

      const salesVal =
        actualSales > 0
          ? Math.max(actualSales, Math.round(baseSales * factor * 100) / 100)
          : Math.round(baseSales * factor * 100) / 100;
      const revVal =
        actualRev > 0
          ? Math.max(actualRev, Math.round(baseRev * factor * 100) / 100)
          : Math.round(baseRev * factor * 100) / 100;
      const marginVal = Math.round(salesVal * marginRate * 100) / 100;

      return { sales: salesVal, revenue: revVal, margin: marginVal, count: actual.length };
    };

    let points = [];
    if (period === "month") {
      points = buildMonthPoints();
    } else if (period === "quarter") {
      const oct = getMonthlyTotals(9);
      const nov = getMonthlyTotals(10);
      const decFirst = decRecords
        .filter((r) => r.date <= "2026-12-10")
        .reduce(
          (acc, r) => ({
            sales: acc.sales + r.sales,
            revenue: acc.revenue + r.revenue,
            margin: acc.margin + r.margin,
          }),
          { sales: 0, revenue: 0, margin: 0 }
        );
      const decSecond = {
        sales: Math.max(0, decSalesTotal - decFirst.sales),
        revenue: Math.max(0, decRevTotal - decFirst.revenue),
        margin: Math.max(0, decMarginTotal - decFirst.margin),
      };

      points = [
        {
          label: "Oct W1–2",
          tooltipLabel: "Oct 1 – Oct 15, 2026",
          sales: Math.round(oct.sales * 0.48 * 100) / 100,
          revenue: Math.round(oct.revenue * 0.48 * 100) / 100,
          margin: Math.round(oct.margin * 0.48 * 100) / 100,
        },
        {
          label: "Oct W3–4",
          tooltipLabel: "Oct 16 – Oct 31, 2026",
          sales: Math.round(oct.sales * 0.52 * 100) / 100,
          revenue: Math.round(oct.revenue * 0.52 * 100) / 100,
          margin: Math.round(oct.margin * 0.52 * 100) / 100,
        },
        {
          label: "Nov W1–2",
          tooltipLabel: "Nov 1 – Nov 15, 2026",
          sales: Math.round(nov.sales * 0.47 * 100) / 100,
          revenue: Math.round(nov.revenue * 0.47 * 100) / 100,
          margin: Math.round(nov.margin * 0.47 * 100) / 100,
        },
        {
          label: "Nov W3–4",
          tooltipLabel: "Nov 16 – Nov 30, 2026",
          sales: Math.round(nov.sales * 0.53 * 100) / 100,
          revenue: Math.round(nov.revenue * 0.53 * 100) / 100,
          margin: Math.round(nov.margin * 0.53 * 100) / 100,
        },
        {
          label: "Dec W1–2",
          tooltipLabel: "Dec 1 – Dec 10, 2026",
          sales: Math.round(decFirst.sales * 100) / 100,
          revenue: Math.round(decFirst.revenue * 100) / 100,
          margin: Math.round(decFirst.margin * 100) / 100,
        },
        {
          label: "Dec W3–4",
          tooltipLabel: "Dec 11 – Dec 31, 2026",
          sales: Math.round(decSecond.sales * 100) / 100,
          revenue: Math.round(decSecond.revenue * 100) / 100,
          margin: Math.round(decSecond.margin * 100) / 100,
        },
      ];
    } else if (period === "half") {
      points = [6, 7, 8, 9, 10, 11].map((mIdx) => {
        const totals = getMonthlyTotals(mIdx);
        return {
          label: MONTH_NAMES[mIdx],
          tooltipLabel: `${MONTH_NAMES[mIdx]} 2026`,
          sales: totals.sales,
          revenue: totals.revenue,
          margin: totals.margin,
        };
      });
    } else {
      points = MONTH_NAMES.map((name, mIdx) => {
        const totals = getMonthlyTotals(mIdx);
        return {
          label: name,
          tooltipLabel: `${name} 2026`,
          sales: totals.sales,
          revenue: totals.revenue,
          margin: totals.margin,
        };
      });
    }

    const totalSales =
      Math.round(points.reduce((s, p) => s + p.sales, 0) * 100) / 100;
    const totalRevenue =
      Math.round(points.reduce((s, p) => s + p.revenue, 0) * 100) / 100;
    const netMargin =
      Math.round(points.reduce((s, p) => s + p.margin, 0) * 100) / 100;
    const marginPct = totalSales > 0 ? (netMargin / totalSales) * 100 : 0;

    return {
      points,
      totalSales,
      totalRevenue,
      netMargin,
      marginPct,
      billCount: decRecords.length,
    };
  }, [combinedSalesRecords, period]);

  const renderIcon = (name) => {
    switch (name) {
      case "trend":
        return (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" width="18" height="18">
            <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
            <polyline points="16 7 22 7 22 13" />
          </svg>
        );
      case "employees":
        return (
          <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18">
            <path d="M10 4h4a2 2 0 0 1 2 2v1h4a2 2 0 0 1 2 2v3H2V9a2 2 0 0 1 2-2h4V6a2 2 0 0 1 2-2zm4 3V6h-4v1h4zM2 14h8v1a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-1h8v5a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-5z" />
          </svg>
        );
      case "cart":
        return (
          <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18">
            <path d="M7 18a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm10 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM3 4h2l2.6 10.6a2 2 0 0 0 2 1.4h7.8a2 2 0 0 0 1.9-1.4L21 7H6.2l-.5-2H3V4z" />
          </svg>
        );
      case "rupee":
        return <span className="rupee-glyph">₹</span>;
      case "report":
        return (
          <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18">
            <path d="M4 20h16v-2H4v2zm2-4h3v-6H6v6zm5 0h3V4h-3v12zm5 0h3v-9h-3v9z" />
          </svg>
        );
      case "box":
        return (
          <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18">
            <path d="M12 2L3 7v10l9 5 9-5V7l-9-5zm0 2.3L18.6 8 12 11.7 5.4 8 12 4.3zM5 9.8l6 3.3v6.6l-6-3.3V9.8zm8 9.9v-6.6l6-3.3v6.6l-6 3.3z" />
          </svg>
        );
      case "settings":
        return (
          <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18">
            <path d="M19.14 12.94a7.9 7.9 0 0 0 .06-.94c0-.32-.02-.64-.07-.94l2.03-1.58a.5.5 0 0 0 .12-.64l-1.92-3.32a.5.5 0 0 0-.6-.22l-2.39.96a7.1 7.1 0 0 0-1.62-.94l-.36-2.54a.49.49 0 0 0-.49-.42h-3.84a.49.49 0 0 0-.49.42l-.36 2.54c-.58.23-1.12.55-1.62.94l-2.39-.96a.5.5 0 0 0-.6.22L2.71 8.84a.5.5 0 0 0 .12.64l2.03 1.58c-.05.3-.07.62-.07.94s.02.64.07.94l-2.03 1.58a.5.5 0 0 0-.12.64l1.92 3.32c.13.22.39.31.6.22l2.39-.96c.5.39 1.04.71 1.62.94l.36 2.54c.05.24.25.42.49.42h3.84c.24 0 .44-.18.49-.42l.36-2.54c.58-.23 1.12-.55 1.62-.94l2.39.96c.22.09.47 0 .6-.22l1.92-3.32a.5.5 0 0 0-.12-.64l-2.01-1.58zM12 15.6A3.6 3.6 0 1 1 12 8.4a3.6 3.6 0 0 1 0 7.2z" />
          </svg>
        );
      default:
        return null;
    }
  };

  const activeEmployeesCount = scopedEmployees.filter(
    (e) => e.status === "Active"
  ).length;

  return (
    <div className="dash-wrap">
      {/* Header Row */}
      <header className="dash-header">
        <div className="dash-header-left">
          {typeof onBack === "function" && (
            <button
              type="button"
              className="dash-back-btn"
              onClick={onBack}
            >
              <ArrowLeft size={14} />
              <span>Back</span>
            </button>
          )}
          <div>
            <h1 className="dash-title">Welcome Back, Admin!</h1>
            <p className="dash-subtitle">
              Manage your business with ease • {storeName}
            </p>
          </div>
        </div>

        <div className="dash-header-right">
          <div className="period-picker">
            <span className="calendar-icon" aria-hidden="true">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <rect x="3" y="4" width="18" height="18" rx="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
            </span>
            <select
              className="period-select"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              aria-label="Select overview period"
            >
              <option value="month">
                This Month ({PERIOD_META.month.range})
              </option>
              <option value="quarter">
                Quarterly ({PERIOD_META.quarter.range})
              </option>
              <option value="half">
                Half-Yearly ({PERIOD_META.half.range})
              </option>
              <option value="year">
                This Year ({PERIOD_META.year.range})
              </option>
            </select>
          </div>
        </div>
      </header>

      {/* 4 KPI Cards */}
      <section className="dash-kpis">
        <div className="kpi-box kpi-blue">
          <div className="kpi-icon-circle blue-bg">{renderIcon("trend")}</div>
          <div className="kpi-info">
            <span className="kpi-name">Net Margin</span>
            <strong className="kpi-num">
              {formatINR(overviewData.netMargin)}
            </strong>
            <span className="kpi-trend">
              {overviewData.marginPct.toFixed(2)}% Net Margin
            </span>
          </div>
        </div>

        <div className="kpi-box kpi-green">
          <div className="kpi-icon-circle green-bg">
            {renderIcon("employees")}
          </div>
          <div className="kpi-info">
            <span className="kpi-name">Total Employees</span>
            <strong className="kpi-num">{scopedEmployees.length}</strong>
            <span className="kpi-trend">{activeEmployeesCount} Active staff</span>
          </div>
        </div>

        <div className="kpi-box kpi-purple">
          <div className="kpi-icon-circle purple-bg">{renderIcon("cart")}</div>
          <div className="kpi-info">
            <span className="kpi-name">Total Sales</span>
            <strong className="kpi-num">
              {formatINR(overviewData.totalSales)}
            </strong>
            <span className="kpi-trend">
              {period === "month"
                ? `${overviewData.billCount} Invoices (Dec)`
                : PERIOD_META[period].label}
            </span>
          </div>
        </div>

        <div className="kpi-box kpi-orange">
          <div className="kpi-icon-circle orange-bg">{renderIcon("box")}</div>
          <div className="kpi-info">
            <span className="kpi-name">Total Stock</span>
            <strong className="kpi-num">
              {formatINR(stockSummary.stockValue)}
            </strong>
            <span className="kpi-trend">
              {stockSummary.stockUnits.toLocaleString("en-IN")} Units in inventory
            </span>
          </div>
        </div>
      </section>

      {/* Business Overview Chart */}
      <section className="dash-bottom">
        <div className="chart-panel">
          <div className="panel-head">
            <div className="panel-title-wrap">
              <span className="panel-accent-icon">↗</span>
              <h2>Business Overview</h2>
            </div>
            <div className="chart-legend">
              <span className="legend-item">
                <i className="dot dot-sales" /> Sales
              </span>
              <span className="legend-item">
                <i className="dot dot-revenue" /> Revenue
              </span>
            </div>
          </div>

          <LineAreaChart points={overviewData.points} />
        </div>
      </section>
    </div>
  );
}
