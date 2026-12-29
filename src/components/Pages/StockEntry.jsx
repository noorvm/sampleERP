import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Check,
  Lock,
  Package,
  Plus,
  ScanBarcode,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import { sortByStockStatus } from '../../utils/statusSort';
import StatusBadge from '../common/StatusBadge';
import './StockEntry.css';

const MAX_SERIAL_SLOTS = 200;

function resizeSerialArray(prev, targetLength) {
  if (prev.length === targetLength) return prev;
  if (prev.length > targetLength) return prev.slice(0, targetLength);
  return [...prev, ...Array(targetLength - prev.length).fill('')];
}

function getStockStatus(product) {
  const qty = Number(product?.qty ?? 0);
  const threshold = Number(product?.lowStockThreshold ?? 0);
  if (qty <= 0) return 'Out of Stock';
  if (qty <= threshold) return 'Low Stock';
  return 'In Stock';
}

function AddStockModal({ product, allProducts, suppliers, onConfirm, onClose }) {
  const currentQty = Number(product.qty ?? 0);
  const status = getStockStatus(product);

  const vendorOptions = useMemo(() => {
    const names = (suppliers || []).map((s) => s.name).filter(Boolean);
    if (product.vendorName && !names.includes(product.vendorName)) {
      names.unshift(product.vendorName);
    }
    return names.length > 0 ? names : ['Malabar Tech Distributors'];
  }, [suppliers, product.vendorName]);

  const [form, setForm] = useState({
    quantity: '',
    vendor: product.vendorName || vendorOptions[0] || '',
    purchaseRate:
      product.purchasedPrice != null && Number(product.purchasedPrice) > 0
        ? String(product.purchasedPrice)
        : '',
    batchNo: product.batchNo && product.batchNo !== 'N/A' ? product.batchNo : '',
    warehouse: product.warehouse || 'Main Store Godown',
    referenceNo: '',
    notes: '',
  });
  const [error, setError] = useState('');
  const [serialNumbers, setSerialNumbers] = useState([]);
  const [scanInput, setScanInput] = useState('');
  const [isScanningSerial, setIsScanningSerial] = useState(false);
  const [scanHint, setScanHint] = useState('');
  const scanInputRef = useRef(null);
  const scanIdleTimerRef = useRef(null);
  const scanBurstRef = useRef({ count: 0, lastAt: 0 });

  const clearScanTimer = () => {
    if (scanIdleTimerRef.current) {
      clearTimeout(scanIdleTimerRef.current);
      scanIdleTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearScanTimer();
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const rawQty = parseInt(form.quantity, 10);
  const qtyToAdd = Number.isFinite(rawQty) && rawQty > 0 ? rawQty : 0;
  const validQty = qtyToAdd > 0;
  const slotCount = Math.min(MAX_SERIAL_SLOTS, qtyToAdd);

  useEffect(() => {
    setSerialNumbers((prev) => resizeSerialArray(prev, slotCount));
  }, [slotCount]);

  // Existing serial numbers already stored in catalog for duplicate detection
  const existingCatalogSerials = useMemo(() => {
    const set = new Set();
    (allProducts || []).forEach((p) => {
      if (p.serialNo) set.add(String(p.serialNo).trim().toUpperCase());
      if (Array.isArray(p.serialNumbers)) {
        p.serialNumbers.forEach((sn) => {
          if (sn) set.add(String(sn).trim().toUpperCase());
        });
      }
    });
    return set;
  }, [allProducts]);

  const serialStats = useMemo(() => {
    const freq = new Map();
    let filledCount = 0;
    const existingMatches = new Set();

    serialNumbers.forEach((sn) => {
      const cleaned = String(sn || '').trim();
      if (!cleaned) return;
      filledCount += 1;
      const key = cleaned.toUpperCase();
      freq.set(key, (freq.get(key) || 0) + 1);
      if (existingCatalogSerials.has(key)) {
        existingMatches.add(key);
      }
    });

    const duplicates = new Set();
    freq.forEach((count, key) => {
      if (count > 1) duplicates.add(key);
    });

    const nextEmptyIndex = serialNumbers.findIndex((sn) => !String(sn || '').trim());
    const allFilled = slotCount > 0 && filledCount === slotCount;

    return {
      filledCount,
      duplicates,
      existingMatches,
      hasDuplicates: duplicates.size > 0,
      hasExistingMatches: existingMatches.size > 0,
      nextEmptyIndex,
      allFilled,
    };
  }, [serialNumbers, slotCount, existingCatalogSerials]);

  const completeSingleScan = (rawValue) => {
    const cleaned = String(rawValue || '').trim();
    clearScanTimer();
    scanBurstRef.current = { count: 0, lastAt: 0 };
    setScanInput('');

    if (!cleaned) return;

    if (slotCount === 0) {
      setIsScanningSerial(false);
      scanInputRef.current?.blur();
      setError('Enter a Quantity greater than 0 before scanning serial numbers.');
      return;
    }

    const targetIdx = serialNumbers.findIndex((sn) => !String(sn || '').trim());
    if (targetIdx === -1) {
      setIsScanningSerial(false);
      scanInputRef.current?.blur();
      setScanHint(`All ${slotCount} serial number slots are already filled.`);
      return;
    }

    const upper = cleaned.toUpperCase();
    const alreadyInList = serialNumbers.some(
      (sn) => String(sn || '').trim().toUpperCase() === upper
    );
    if (alreadyInList) {
      scanInputRef.current?.focus();
      setError(`Duplicate serial "${cleaned}" skipped — scan a different item for Unit #${targetIdx + 1}.`);
      return;
    }

    if (existingCatalogSerials.has(upper)) {
      scanInputRef.current?.focus();
      setError(`Serial "${cleaned}" already exists in stock — scan a unique serial for Unit #${targetIdx + 1}.`);
      return;
    }

    setError('');
    const nextList = [...serialNumbers];
    nextList[targetIdx] = cleaned;
    setSerialNumbers(nextList);

    const nextEmptyIdx = nextList.findIndex((sn) => !String(sn || '').trim());
    if (nextEmptyIdx === -1) {
      setIsScanningSerial(false);
      scanInputRef.current?.blur();
      setScanHint(`All ${slotCount} serial numbers added.`);
    } else {
      setIsScanningSerial(true);
      requestAnimationFrame(() => scanInputRef.current?.focus());
      setScanHint(
        `Unit #${targetIdx + 1} added (${cleaned}) — ready for Unit #${nextEmptyIdx + 1} of ${slotCount}.`
      );
    }
  };

  const handleToggleScan = () => {
    if (serialStats.allFilled || slotCount === 0) return;
    if (isScanningSerial) {
      clearScanTimer();
      scanBurstRef.current = { count: 0, lastAt: 0 };
      setIsScanningSerial(false);
      scanInputRef.current?.blur();
      return;
    }
    scanBurstRef.current = { count: 0, lastAt: 0 };
    setError('');
    setIsScanningSerial(true);
    scanInputRef.current?.focus();
    setScanHint(
      `Scanning active — scan Unit #${serialStats.nextEmptyIndex + 1} of ${slotCount}. Auto-advances after each scan.`
    );
  };

  const handleScanInputChange = (e) => {
    const val = e.target.value;
    setScanInput(val);

    if (!isScanningSerial || !val.trim()) return;

    const now = Date.now();
    const prevBurst = scanBurstRef.current;
    if (now - prevBurst.lastAt < 80) {
      scanBurstRef.current = { count: prevBurst.count + 1, lastAt: now };
    } else {
      scanBurstRef.current = { count: 1, lastAt: now };
    }

    clearScanTimer();
    if (scanBurstRef.current.count >= 4 && val.trim().length >= 4) {
      scanIdleTimerRef.current = setTimeout(() => {
        completeSingleScan(val);
      }, 280);
    }
  };

  const handleScanInputKeyDown = (e) => {
    if (e.key === 'Enter' || (e.key === 'Tab' && scanInput.trim())) {
      if (e.key === 'Enter') e.preventDefault();
      completeSingleScan(scanInput);
    }
  };

  const handleUpdateSerialSlot = (index, value) => {
    setSerialNumbers((prev) => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
  };

  const handleClearAllSerials = () => {
    clearScanTimer();
    setIsScanningSerial(false);
    setScanInput('');
    setScanHint('');
    setSerialNumbers(Array(slotCount).fill(''));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validQty) {
      setError('Please enter a valid whole quantity greater than 0.');
      return;
    }
    if (serialStats.hasDuplicates) {
      setError('Each unit must have a unique serial number. Fix duplicates first.');
      return;
    }
    if (serialStats.hasExistingMatches) {
      setError('One or more serial numbers already exist in stock. Enter unique serial numbers.');
      return;
    }
    const cleanedSerials = serialNumbers
      .map((sn) => String(sn || '').trim())
      .filter(Boolean);
    if (cleanedSerials.length !== slotCount) {
      setError(
        `Please enter all ${slotCount} serial numbers (${cleanedSerials.length}/${slotCount} added).`
      );
      return;
    }
    setError('');
    onConfirm({
      product,
      quantity: qtyToAdd,
      serialNumbers: cleanedSerials,
      vendor: form.vendor,
      purchaseRate: form.purchaseRate,
      batchNo: form.batchNo.trim(),
      warehouse: form.warehouse.trim(),
      referenceNo: form.referenceNo.trim(),
      notes: form.notes.trim(),
    });
    onClose();
  };

  return (
    <div className="se-modal-backdrop" onClick={onClose}>
      <div
        className="se-modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="se-modal-heading"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="se-modal-header">
          <div className="se-modal-title-group">
            <div className="se-modal-icon">
              <Package size={18} />
            </div>
            <div>
              <h2 id="se-modal-heading" className="se-modal-title">
                Add Stock
              </h2>
              <p className="se-modal-subtitle">
                Enter quantity and receiving details for this product
              </p>
            </div>
          </div>
          <button
            type="button"
            className="se-icon-btn"
            onClick={onClose}
            aria-label="Close dialog"
          >
            <X size={17} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="se-modal-form">
          <div className="se-modal-body">
            {/* Auto-filled, non-editable product details */}
            <div className="se-readonly-box">
              <div className="se-readonly-head">
                <span className="se-readonly-label">
                  <Lock size={12} />
                  Product Details (Auto-filled • Read Only)
                </span>
                <StatusBadge status={status} />
              </div>

              <div className="se-readonly-grid">
                <div className="se-readonly-field is-span-2">
                  <span className="se-readonly-key">Product Name</span>
                  <input
                    type="text"
                    className="se-readonly-input"
                    value={product.name || '—'}
                    readOnly
                    tabIndex={-1}
                  />
                </div>

                <div className="se-readonly-field">
                  <span className="se-readonly-key">SKU</span>
                  <input
                    type="text"
                    className="se-readonly-input tabular-nums"
                    value={product.id || '—'}
                    readOnly
                    tabIndex={-1}
                  />
                </div>

                <div className="se-readonly-field">
                  <span className="se-readonly-key">HSN Code</span>
                  <input
                    type="text"
                    className="se-readonly-input tabular-nums"
                    value={product.hsnCode || '—'}
                    readOnly
                    tabIndex={-1}
                  />
                </div>

                <div className="se-readonly-field">
                  <span className="se-readonly-key">Available Stock</span>
                  <input
                    type="text"
                    className="se-readonly-input tabular-nums"
                    value={`${currentQty} ${product.unit || 'Pcs'}`}
                    readOnly
                    tabIndex={-1}
                  />
                </div>

                <div className="se-readonly-field">
                  <span className="se-readonly-key">GST %</span>
                  <input
                    type="text"
                    className="se-readonly-input tabular-nums"
                    value={`${product.gstPct ?? 0}%`}
                    readOnly
                    tabIndex={-1}
                  />
                </div>

                <div className="se-readonly-field">
                  <span className="se-readonly-key">Brand</span>
                  <input
                    type="text"
                    className="se-readonly-input"
                    value={product.brand || '—'}
                    readOnly
                    tabIndex={-1}
                  />
                </div>

                <div className="se-readonly-field">
                  <span className="se-readonly-key">Category</span>
                  <input
                    type="text"
                    className="se-readonly-input"
                    value={product.category || '—'}
                    readOnly
                    tabIndex={-1}
                  />
                </div>

                <div className="se-readonly-field">
                  <span className="se-readonly-key">Unit</span>
                  <input
                    type="text"
                    className="se-readonly-input"
                    value={product.unit || 'Pcs'}
                    readOnly
                    tabIndex={-1}
                  />
                </div>
              </div>
            </div>

            {error && <div className="se-error-banner">{error}</div>}

            {/* Stock entry fields */}
            <div className="se-form-grid">
              <div>
                <label htmlFor="se-qty-input" className="pos-label">
                  Quantity to Add ({product.unit || 'Pcs'}) *
                </label>
                <input
                  id="se-qty-input"
                  type="number"
                  min="1"
                  max={MAX_SERIAL_SLOTS}
                  step="1"
                  value={form.quantity}
                  onChange={(e) => setForm((p) => ({ ...p, quantity: e.target.value }))}
                  onWheel={(e) => e.currentTarget.blur()}
                  placeholder="Enter stock quantity"
                  className="pos-input pe-no-spinner"
                  autoFocus
                />
                {validQty && (
                  <div className="se-qty-preview tabular-nums">
                    New Stock: {currentQty} + {qtyToAdd} = {currentQty + qtyToAdd}{' '}
                    {product.unit || 'Pcs'}
                  </div>
                )}
              </div>

              <div>
                <label htmlFor="se-rate-input" className="pos-label">
                  Purchase Rate / Unit (₹)
                </label>
                <input
                  id="se-rate-input"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.purchaseRate}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, purchaseRate: e.target.value }))
                  }
                  onWheel={(e) => e.currentTarget.blur()}
                  placeholder="0.00"
                  className="pos-input pe-no-spinner"
                />
              </div>

              <div className="se-form-full">
                {/* Per-Unit Serial Numbers Section (Scan / Manual Entry Only — No Auto-Generate) */}
                <div className="pe-serial-panel se-serial-panel">
                  <div className="pe-serial-panel-head">
                    <div>
                      <div className="pe-serial-panel-title">
                        Serial Numbers ({slotCount} {slotCount === 1 ? 'Unit' : 'Units'})
                      </div>
                      <div className="pe-serial-panel-sub">
                        Enter or scan a unique serial number for each unit being added.
                      </div>
                    </div>

                    <div className="pe-serial-head-right">
                      <span
                        className={`pe-serial-count-pill${
                          serialStats.hasDuplicates || serialStats.hasExistingMatches
                            ? ' is-error'
                            : serialStats.allFilled
                            ? ' is-done'
                            : ''
                        }`}
                      >
                        {serialStats.hasDuplicates
                          ? `${serialStats.duplicates.size} Duplicate${
                              serialStats.duplicates.size === 1 ? '' : 's'
                            }`
                          : serialStats.hasExistingMatches
                          ? `${serialStats.existingMatches.size} Already Exists`
                          : `${serialStats.filledCount} / ${slotCount} Added`}
                      </span>

                      {serialStats.filledCount > 0 && (
                        <button
                          type="button"
                          className="pe-serial-clear-all"
                          onClick={handleClearAllSerials}
                        >
                          <Trash2 size={12} />
                          <span>Clear All</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Scan / Quick-Entry Bar (No Auto-Generate Option) */}
                  <div className="se-serial-action-bar">
                    <input
                      ref={scanInputRef}
                      type="text"
                      className={`pe-control se-serial-capture-input${
                        isScanningSerial ? ' is-scanning' : ''
                      }`}
                      placeholder={
                        slotCount === 0
                          ? 'Enter quantity above first...'
                          : serialStats.allFilled
                          ? `All ${slotCount} serial numbers added`
                          : `Scan or type Unit #${serialStats.nextEmptyIndex + 1} serial no...`
                      }
                      value={scanInput}
                      disabled={serialStats.allFilled || slotCount === 0}
                      onChange={handleScanInputChange}
                      onKeyDown={handleScanInputKeyDown}
                      onBlur={() => {
                        clearScanTimer();
                        setIsScanningSerial(false);
                      }}
                    />
                    <button
                      type="button"
                      className={`pe-serial-scan-btn se-serial-scan-btn${
                        isScanningSerial
                          ? ' is-active'
                          : serialStats.allFilled
                          ? ' is-done'
                          : ''
                      }`}
                      disabled={serialStats.allFilled || slotCount === 0}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={handleToggleScan}
                    >
                      {serialStats.allFilled ? <Check size={14} /> : <ScanBarcode size={14} />}
                      <span>
                        {serialStats.allFilled
                          ? 'All Scanned'
                          : isScanningSerial
                          ? 'Stop'
                          : 'Scan'}
                      </span>
                    </button>
                  </div>

                  {scanHint && (
                    <div
                      className={`pe-serial-hint${isScanningSerial ? ' is-active' : ' is-done'}`}
                    >
                      {scanHint}
                    </div>
                  )}

                  {qtyToAdd > MAX_SERIAL_SLOTS && (
                    <div className="pe-serial-hint is-match">
                      Showing first {MAX_SERIAL_SLOTS} serial slots for performance.
                    </div>
                  )}

                  {slotCount > 0 && (
                    <div className="pe-serial-grid se-serial-grid-scroll">
                      {serialNumbers.map((sn, idx) => {
                        const cleaned = String(sn || '').trim().toUpperCase();
                        const isDup = cleaned !== '' && serialStats.duplicates.has(cleaned);
                        const isExisting =
                          cleaned !== '' && serialStats.existingMatches.has(cleaned);
                        const isTarget =
                          isScanningSerial && idx === serialStats.nextEmptyIndex;
                        return (
                          <div
                            key={idx}
                            className={`pe-serial-slot${
                              isDup || isExisting
                                ? ' is-dup'
                                : isTarget
                                ? ' is-target'
                                : cleaned
                                ? ' is-filled'
                                : ''
                            }`}
                          >
                            <span className="pe-serial-idx">#{idx + 1}</span>
                            <input
                              type="text"
                              className="pe-serial-slot-input"
                              placeholder={`Serial no #${idx + 1}`}
                              value={sn}
                              onChange={(e) => handleUpdateSerialSlot(idx, e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') e.preventDefault();
                              }}
                            />
                            {(isDup || isExisting) && (
                              <span
                                className="pe-serial-dup-icon"
                                title={
                                  isDup
                                    ? 'Duplicate serial number'
                                    : 'Serial number already exists in stock'
                                }
                              >
                                <AlertCircle size={13} />
                              </span>
                            )}
                            {sn && (
                              <button
                                type="button"
                                className="pe-serial-slot-clear"
                                onClick={() => handleUpdateSerialSlot(idx, '')}
                                aria-label={`Clear serial #${idx + 1}`}
                              >
                                <X size={12} />
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              <div className="se-form-full">
                <label htmlFor="se-vendor-select" className="pos-label">
                  Supplier / Vendor
                </label>
                <select
                  id="se-vendor-select"
                  value={form.vendor}
                  onChange={(e) => setForm((p) => ({ ...p, vendor: e.target.value }))}
                  className="pos-select"
                >
                  {vendorOptions.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="se-batch-input" className="pos-label">
                  Batch No
                </label>
                <input
                  id="se-batch-input"
                  type="text"
                  value={form.batchNo}
                  onChange={(e) => setForm((p) => ({ ...p, batchNo: e.target.value }))}
                  placeholder="e.g., BCH-2612"
                  className="pos-input"
                />
              </div>

              <div>
                <label htmlFor="se-ref-input" className="pos-label">
                  Invoice / Reference No
                </label>
                <input
                  id="se-ref-input"
                  type="text"
                  value={form.referenceNo}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, referenceNo: e.target.value }))
                  }
                  placeholder="e.g., INV-SUP-1042"
                  className="pos-input"
                />
              </div>

              <div className="se-form-full">
                <label htmlFor="se-warehouse-input" className="pos-label">
                  Warehouse / Location
                </label>
                <input
                  id="se-warehouse-input"
                  type="text"
                  value={form.warehouse}
                  onChange={(e) => setForm((p) => ({ ...p, warehouse: e.target.value }))}
                  placeholder="Main Store Godown"
                  className="pos-input"
                />
              </div>

              <div className="se-form-full">
                <label htmlFor="se-notes-input" className="pos-label">
                  Notes
                </label>
                <textarea
                  id="se-notes-input"
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
                  placeholder="Optional receiving notes"
                  className="pos-textarea"
                />
              </div>
            </div>
          </div>

          <div className="se-modal-footer">
            <button type="button" className="pos-btn pos-btn-outline" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="pos-btn pos-btn-primary">
              <Plus size={15} />
              Add Stock
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function StockEntry() {
  const location = useLocation();
  const navigate = useNavigate();
  const { products, suppliers, filterByBranch, adjustProductStock } = useErp();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [categoryFilter, setCategoryFilter] = useState('All Categories');
  const [activeProductId, setActiveProductId] = useState(null);
  const [toast, setToast] = useState('');

  // Auto-open Add Stock modal when navigated from Product Details or Low Stock Alerts
  useEffect(() => {
    const targetId = location.state?.openProductId;
    if (targetId) {
      setActiveProductId(targetId);
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.state, location.pathname, navigate]);

  const scopedProducts = useMemo(
    () => sortByStockStatus(filterByBranch(products)),
    [products, filterByBranch]
  );

  const categories = useMemo(() => {
    const unique = new Set(
      scopedProducts.map((p) => p.category).filter(Boolean)
    );
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [scopedProducts]);

  const counts = useMemo(() => {
    let outOfStock = 0;
    let lowStock = 0;
    let inStock = 0;
    scopedProducts.forEach((p) => {
      const s = getStockStatus(p);
      if (s === 'Out of Stock') outOfStock += 1;
      else if (s === 'Low Stock') lowStock += 1;
      else inStock += 1;
    });
    return { total: scopedProducts.length, outOfStock, lowStock, inStock };
  }, [scopedProducts]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return scopedProducts.filter((p) => {
      const status = getStockStatus(p);
      if (statusFilter !== 'All Status' && status !== statusFilter) {
        return false;
      }
      if (categoryFilter !== 'All Categories' && p.category !== categoryFilter) {
        return false;
      }
      if (q) {
        const hay = `${p.name} ${p.id} ${p.hsnCode} ${p.brand} ${p.barcode}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [scopedProducts, searchQuery, statusFilter, categoryFilter]);

  const activeProduct = useMemo(
    () => scopedProducts.find((p) => p.id === activeProductId) || null,
    [scopedProducts, activeProductId]
  );

  const handleConfirmAddStock = ({ product, quantity, serialNumbers }) => {
    adjustProductStock(product.id, quantity, serialNumbers);
    const updatedQty = Number(product.qty ?? 0) + quantity;
    setToast(
      `Added +${quantity} ${product.unit || 'Pcs'} (${serialNumbers.length} serial${
        serialNumbers.length === 1 ? '' : 's'
      }) to ${product.name} (${product.id}). Available stock: ${updatedQty} ${
        product.unit || 'Pcs'
      }.`
    );
    setTimeout(() => setToast(''), 4000);
  };

  return (
    <div className="se-page">
      {/* Compact Header Row */}
      <div className="se-header">
        <div className="se-header-left">
          <h1 className="se-title">Stock Entry</h1>
          <span className="pos-badge badge-slate">
            {counts.total} {counts.total === 1 ? 'Product' : 'Products'}
          </span>
        </div>

        <div className="se-summary-pills">
          <button
            type="button"
            className={`se-stat-pill ${statusFilter === 'All Status' ? 'is-active' : ''}`}
            onClick={() => setStatusFilter('All Status')}
          >
            All ({counts.total})
          </button>
          <button
            type="button"
            className={`se-stat-pill is-danger ${statusFilter === 'Out of Stock' ? 'is-active' : ''}`}
            onClick={() => setStatusFilter('Out of Stock')}
          >
            Out of Stock ({counts.outOfStock})
          </button>
          <button
            type="button"
            className={`se-stat-pill is-amber ${statusFilter === 'Low Stock' ? 'is-active' : ''}`}
            onClick={() => setStatusFilter('Low Stock')}
          >
            Low Stock ({counts.lowStock})
          </button>
          <button
            type="button"
            className={`se-stat-pill is-success ${statusFilter === 'In Stock' ? 'is-active' : ''}`}
            onClick={() => setStatusFilter('In Stock')}
          >
            In Stock ({counts.inStock})
          </button>
        </div>
      </div>

      {toast && (
        <div className="se-toast" role="status">
          <span>{toast}</span>
          <button
            type="button"
            className="se-toast-close"
            onClick={() => setToast('')}
            aria-label="Dismiss message"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Compact Filter Bar */}
      <div className="se-filter-bar">
        <div className="se-search-wrap">
          <Search size={14} className="se-search-icon" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by product name, SKU, or HSN code..."
            className="pos-input se-filter-control se-search-input"
            aria-label="Search products"
          />
          {searchQuery && (
            <button
              type="button"
              className="se-search-clear"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
            >
              <X size={13} />
            </button>
          )}
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="pos-select se-filter-control"
          aria-label="Filter by category"
        >
          <option value="All Categories">All Categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="pos-select se-filter-control"
          aria-label="Filter by stock status"
        >
          <option value="All Status">All Status</option>
          <option value="Out of Stock">Out of Stock</option>
          <option value="Low Stock">Low Stock</option>
          <option value="In Stock">In Stock</option>
        </select>
      </div>

      {/* Product Stock Table */}
      <div className="pos-card se-table-card">
        <div className="se-table-scroll">
          <table className="pos-table se-table">
            <thead>
              <tr>
                <th>SKU</th>
                <th>Product Name</th>
                <th>HSN Code</th>
                <th className="se-th-right">Available Stock</th>
                <th className="se-th-center">Status</th>
                <th className="se-th-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="se-empty-row">
                    No products matched your search or filter.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => {
                  const status = getStockStatus(product);
                  return (
                    <tr key={product.id}>
                      <td className="se-sku-cell tabular-nums">{product.id}</td>
                      <td>
                        <div className="se-product-cell">
                          {product.image ? (
                            <img
                              src={product.image}
                              alt={product.name}
                              className="se-product-thumb"
                            />
                          ) : (
                            <div className="se-product-thumb-fallback">
                              <Package size={15} />
                            </div>
                          )}
                          <div>
                            <div className="se-product-name">{product.name}</div>
                            <div className="se-product-meta">
                              {product.brand || '—'}
                              {product.category ? ` • ${product.category}` : ''}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="se-hsn-cell tabular-nums">
                        {product.hsnCode || '—'}
                      </td>
                      <td className="se-stock-cell tabular-nums">
                        {Number(product.qty ?? 0)}
                        <span className="se-stock-unit">{product.unit || 'Pcs'}</span>
                      </td>
                      <td className="se-td-center">
                        <StatusBadge status={status} />
                      </td>
                      <td className="se-td-right">
                        <button
                          type="button"
                          className="pos-btn pos-btn-primary pos-btn-sm"
                          onClick={() => setActiveProductId(product.id)}
                        >
                          <Plus size={14} />
                          Add Stock
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Stock Popup Modal */}
      {activeProduct && (
        <AddStockModal
          product={activeProduct}
          allProducts={products}
          suppliers={suppliers}
          onConfirm={handleConfirmAddStock}
          onClose={() => setActiveProductId(null)}
        />
      )}
    </div>
  );
}
