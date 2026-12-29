import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  ScanBarcode,
  Send,
  Sparkles,
  Trash2,
  X,
  AlertCircle,
  Upload,
  FileText,
  ExternalLink,
} from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import { formatFileSize } from '../common/DocumentUploadSection';

const DUMMY_VENDORS = [
  'Malabar Tech Distributors (Kozhikode • GSTIN: 32AAACM4512D1ZP)',
  'Kochi Retail Systems Pvt Ltd (Ernakulam • GSTIN: 32AABCK8921F1Z4)',
  'Trivandrum POS & Peripherals (TVM • GSTIN: 32AAACT3309M1Z8)',
];

const MAX_SERIAL_SLOTS = 200;

const fmt4 = (v) => {
  const n = parseFloat(v);
  return Number.isFinite(n) ? n.toFixed(4) : '0.0000';
};

function sanitizePrefixPart(str) {
  return String(str || '')
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '')
    .slice(0, 4);
}

function buildDefaultPrefix(brand, modelNo, productName) {
  const b = sanitizePrefixPart(brand);
  const m = sanitizePrefixPart(modelNo);
  const p = sanitizePrefixPart(productName);
  const parts = [b || p || 'PRD', m].filter(Boolean);
  return parts.join('-');
}

function resizeSerialArray(prev, targetCount) {
  const count = Math.max(0, Math.min(MAX_SERIAL_SLOTS, targetCount));
  if (prev.length === count) return prev;
  if (prev.length > count) return prev.slice(0, count);
  return [...prev, ...Array(count - prev.length).fill('')];
}

export default function PurchaseEntry() {
  const navigate = useNavigate();
  const { products, suppliers, addProduct } = useErp();
  const [toast, setToast] = useState({ msg: '', type: '' });

  // Serial number workflow state
  const [serialMode, setSerialMode] = useState('scan'); // 'scan' | 'generate'
  const [serialPrefix, setSerialPrefix] = useState('');
  const [scanInput, setScanInput] = useState('');
  const [isScanningSerial, setIsScanningSerial] = useState(false);
  const [matchedProductHint, setMatchedProductHint] = useState(null);
  const scanInputRef = useRef(null);
  const scanIdleTimerRef = useRef(null);
  const scanBurstRef = useRef({ count: 0, lastAt: 0 });
  const [billFiles, setBillFiles] = useState([]);
  const [isDraggingBill, setIsDraggingBill] = useState(false);
  const billFileInputRef = useRef(null);
  const billFilesRef = useRef([]);

  useEffect(() => {
    billFilesRef.current = billFiles;
  }, [billFiles]);

  useEffect(() => {
    return () => {
      billFilesRef.current.forEach((f) => {
        if (f.previewUrl) URL.revokeObjectURL(f.previewUrl);
      });
    };
  }, []);

  const vendorOptions = useMemo(() => {
    const list = suppliers.map(
      (s) => `${s.name}${s.gstin ? ` (GSTIN: ${s.gstin})` : ''}`
    );
    return list.length > 0 ? list : DUMMY_VENDORS;
  }, [suppliers]);

  const [form, setForm] = useState(() => ({
    qrCode: '',
    productName: '',
    brand: '',
    modelNo: '',
    hsnCode: '',
    unit: 'Pcs',
    qty: '10',
    discountPct: '0',
    warrantyPeriod: '1 Year',
    vendor: vendorOptions[0],
    igstPct: '18',
    cgstPct: '9',
    sgstPct: '9',
    landingCost: '',
    marginPct: '15',
    marginAmount: '',
    gstExclusiveRate: '',
    gstInclusiveRate: '',
    mrp: '',
  }));

  const rawQty = parseInt(form.qty, 10);
  const qtyCount = Number.isFinite(rawQty) && rawQty > 0 ? rawQty : 0;
  const slotCount = Math.min(MAX_SERIAL_SLOTS, qtyCount);

  const [serialNumbers, setSerialNumbers] = useState(() => Array(10).fill(''));

  // Keep serial slots synchronized with Quantity
  useEffect(() => {
    setSerialNumbers((prev) => resizeSerialArray(prev, slotCount));
  }, [slotCount]);

  useEffect(() => {
    return () => {
      if (scanIdleTimerRef.current) clearTimeout(scanIdleTimerRef.current);
    };
  }, []);

  // Existing serial numbers already stored in catalog
  const existingCatalogSerials = useMemo(() => {
    const set = new Set();
    products.forEach((p) => {
      if (p.serialNo) set.add(String(p.serialNo).trim().toUpperCase());
      if (Array.isArray(p.serialNumbers)) {
        p.serialNumbers.forEach((sn) => {
          if (sn) set.add(String(sn).trim().toUpperCase());
        });
      }
    });
    return set;
  }, [products]);

  // Serial counts for duplicate detection within the current entry
  const serialStats = useMemo(() => {
    const freq = new Map();
    let filledCount = 0;

    serialNumbers.forEach((sn) => {
      const cleaned = String(sn || '').trim();
      if (!cleaned) return;
      filledCount += 1;
      const key = cleaned.toUpperCase();
      freq.set(key, (freq.get(key) || 0) + 1);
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
      hasDuplicates: duplicates.size > 0,
      nextEmptyIndex,
      allFilled,
    };
  }, [serialNumbers, slotCount]);

  const cgst = parseFloat(form.cgstPct) || 0;
  const sgst = parseFloat(form.sgstPct) || 0;
  const igst = Number((cgst + sgst).toFixed(4));

  const recalcFromCost = (costVal, marginPctVal, gstVal) => {
    const cost = parseFloat(costVal);
    const mPct = parseFloat(marginPctVal) || 0;
    if (!Number.isFinite(cost) || cost <= 0) {
      return { marginAmount: '', gstExclusiveRate: '', gstInclusiveRate: '', mrp: '' };
    }
    const mAmt = (cost * mPct) / 100;
    const excl = cost + mAmt;
    const incl = excl * (1 + gstVal / 100);
    return {
      marginAmount: fmt4(mAmt),
      gstExclusiveRate: fmt4(excl),
      gstInclusiveRate: fmt4(incl),
      mrp: fmt4(incl),
    };
  };

  const onLandingCostChange = (val) => {
    setForm((p) => ({
      ...p,
      landingCost: val,
      ...recalcFromCost(val, p.marginPct, igst),
    }));
  };

  const onMarginPctChange = (val) => {
    setForm((p) => ({
      ...p,
      marginPct: val,
      ...recalcFromCost(p.landingCost, val, igst),
    }));
  };

  const onMarginAmountChange = (val) => {
    const cost = parseFloat(form.landingCost) || 0;
    const mAmt = parseFloat(val);
    if (!Number.isFinite(mAmt)) {
      setForm((p) => ({ ...p, marginAmount: val }));
      return;
    }
    const mPct = cost > 0 ? ((mAmt / cost) * 100).toFixed(2) : '0';
    const excl = cost + mAmt;
    const incl = excl * (1 + igst / 100);
    setForm((p) => ({
      ...p,
      marginAmount: val,
      marginPct: String(Number(mPct)),
      gstExclusiveRate: fmt4(excl),
      gstInclusiveRate: fmt4(incl),
      mrp: fmt4(incl),
    }));
  };

  const onGstExclusiveChange = (val) => {
    const cost = parseFloat(form.landingCost) || 0;
    const excl = parseFloat(val);
    if (!Number.isFinite(excl)) {
      setForm((p) => ({ ...p, gstExclusiveRate: val }));
      return;
    }
    const mAmt = excl - cost;
    const mPct = cost > 0 ? ((mAmt / cost) * 100).toFixed(2) : '0';
    const incl = excl * (1 + igst / 100);
    setForm((p) => ({
      ...p,
      gstExclusiveRate: val,
      marginAmount: fmt4(mAmt),
      marginPct: String(Number(mPct)),
      gstInclusiveRate: fmt4(incl),
      mrp: fmt4(incl),
    }));
  };

  const onGstInclusiveChange = (val) => {
    const cost = parseFloat(form.landingCost) || 0;
    const incl = parseFloat(val);
    if (!Number.isFinite(incl)) {
      setForm((p) => ({ ...p, gstInclusiveRate: val }));
      return;
    }
    const excl = incl / (1 + igst / 100);
    const mAmt = excl - cost;
    const mPct = cost > 0 ? ((mAmt / cost) * 100).toFixed(2) : '0';
    setForm((p) => ({
      ...p,
      gstInclusiveRate: val,
      gstExclusiveRate: fmt4(excl),
      marginAmount: fmt4(mAmt),
      marginPct: String(Number(mPct)),
      mrp: fmt4(incl),
    }));
  };

  const onIgstChange = (val) => {
    const newGst = parseFloat(val) || 0;
    const half = String(Number((newGst / 2).toFixed(4)));
    setForm((p) => ({
      ...p,
      igstPct: val,
      cgstPct: half,
      sgstPct: half,
      ...recalcFromCost(p.landingCost, p.marginPct, newGst),
    }));
  };

  const onCgstChange = (val) => {
    const nextCgst = parseFloat(val) || 0;
    setForm((p) => {
      const nextSgst = parseFloat(p.sgstPct) || 0;
      const totalGst = Number((nextCgst + nextSgst).toFixed(4));
      return {
        ...p,
        cgstPct: val,
        igstPct: String(totalGst),
        ...recalcFromCost(p.landingCost, p.marginPct, totalGst),
      };
    });
  };

  const onSgstChange = (val) => {
    const nextSgst = parseFloat(val) || 0;
    setForm((p) => {
      const nextCgst = parseFloat(p.cgstPct) || 0;
      const totalGst = Number((nextCgst + nextSgst).toFixed(4));
      return {
        ...p,
        sgstPct: val,
        igstPct: String(totalGst),
        ...recalcFromCost(p.landingCost, p.marginPct, totalGst),
      };
    });
  };

  const preventWheelStep = (e) => {
    e.currentTarget.blur();
  };

  // Bottom bar per-unit & quantity-multiplied summary (4-decimal precision)
  const rawCost = parseFloat(form.landingCost);
  const costNum = Number.isFinite(rawCost) && rawCost > 0 ? rawCost : 0;
  const rawDisc = parseFloat(form.discountPct);
  const discNum = Number.isFinite(rawDisc) ? rawDisc : 0;
  const rawMarginPct = parseFloat(form.marginPct);
  const marginPctNum = Number.isFinite(rawMarginPct) ? rawMarginPct : 0;
  const rawMarginAmt = parseFloat(form.marginAmount);
  const marginAmtUnit =
    costNum > 0
      ? Number.isFinite(rawMarginAmt)
        ? rawMarginAmt
        : (costNum * marginPctNum) / 100
      : 0;
  const taxableUnit = costNum * (1 - discNum / 100);
  const cgstAmt = (taxableUnit * cgst) / 100;
  const sgstAmt = (taxableUnit * sgst) / 100;
  const finalUnitPrice = taxableUnit + cgstAmt + sgstAmt;

  const totalMultiplier = qtyCount > 0 ? qtyCount : 0;
  const totalPurchaseCost = costNum * totalMultiplier;
  const totalTaxable = taxableUnit * totalMultiplier;
  const totalMargin = marginAmtUnit * totalMultiplier;
  const totalGst = (cgstAmt + sgstAmt) * totalMultiplier;
  const grandTotal = finalUnitPrice * totalMultiplier;

  const showToast = (msg, type = '') => {
    setToast({ msg, type });
    setTimeout(() => setToast({ msg: '', type: '' }), 4000);
  };

  const clearScanTimer = () => {
    if (scanIdleTimerRef.current) {
      clearTimeout(scanIdleTimerRef.current);
      scanIdleTimerRef.current = null;
    }
  };

  const handleFillFromExisting = (matched) => {
    if (!matched) return;
    setForm((prev) => {
      const nextIgstPct = String(parseFloat(matched.gstPct ?? prev.igstPct) || 0);
      const nextGst = parseFloat(nextIgstPct) || 0;
      const nextCost =
        matched.purchasedPrice != null ? String(matched.purchasedPrice) : prev.landingCost;
      const recalced = recalcFromCost(nextCost, prev.marginPct, nextGst);
      const matchedVendor =
        matched.vendorName
          ? vendorOptions.find((v) =>
              v.toLowerCase().includes(String(matched.vendorName).toLowerCase())
            ) || prev.vendor
          : prev.vendor;

      return {
        ...prev,
        qrCode: matched.qrCode || matched.barcode || prev.qrCode,
        productName: matched.name || prev.productName,
        brand: matched.brand || prev.brand,
        modelNo: matched.modelNo || prev.modelNo,
        unit: matched.unit || prev.unit,
        hsnCode: matched.hsnCode || prev.hsnCode,
        vendor: matchedVendor,
        igstPct: nextIgstPct,
        cgstPct: String(Number((nextGst / 2).toFixed(4))),
        sgstPct: String(Number((nextGst / 2).toFixed(4))),
        landingCost: nextCost,
        ...recalced,
        ...(matched.sellPrice ? { gstExclusiveRate: fmt4(matched.sellPrice) } : {}),
        ...(matched.mrp ? { mrp: fmt4(matched.mrp) } : {}),
      };
    });
    setMatchedProductHint(null);
    showToast(`Filled product details from existing item: ${matched.name} (${matched.id}).`, 'success');
  };

  // Captures a serial number and automatically advances to the next empty slot in series
  const completeSingleScan = (rawValue) => {
    clearScanTimer();
    scanBurstRef.current = { count: 0, lastAt: 0 };
    const cleaned = String(rawValue || '').trim();
    setScanInput('');

    if (!cleaned) {
      if (isScanningSerial) scanInputRef.current?.focus();
      return;
    }

    if (slotCount === 0) {
      setIsScanningSerial(false);
      scanInputRef.current?.blur();
      showToast('Set Quantity to at least 1 before adding serial numbers.', 'error');
      return;
    }

    const targetIdx = serialNumbers.findIndex((sn) => !String(sn || '').trim());
    if (targetIdx === -1) {
      setIsScanningSerial(false);
      scanInputRef.current?.blur();
      showToast(`All ${slotCount} serial number slots are already filled.`, 'success');
      return;
    }

    const upper = cleaned.toUpperCase();
    const alreadyInList = serialNumbers.some(
      (sn) => String(sn || '').trim().toUpperCase() === upper
    );
    if (alreadyInList) {
      // Keep scanning active so the user can immediately scan the next valid unit
      scanInputRef.current?.focus();
      showToast(
        `Duplicate serial "${cleaned}" skipped — scan a different item for Unit #${targetIdx + 1}.`,
        'error'
      );
      return;
    }

    const nextList = [...serialNumbers];
    nextList[targetIdx] = cleaned;
    setSerialNumbers(nextList);

    // Check if the scanned code matches an existing product in catalog
    const hit = products.find(
      (p) =>
        String(p.serialNo || '').trim().toUpperCase() === upper ||
        String(p.barcode || '').trim().toUpperCase() === upper ||
        String(p.qrCode || '').trim().toUpperCase() === upper ||
        (Array.isArray(p.serialNumbers) &&
          p.serialNumbers.some((sn) => String(sn).trim().toUpperCase() === upper))
    );
    if (hit) {
      setMatchedProductHint(hit);
    }

    const nextEmptyIdx = nextList.findIndex((sn) => !String(sn || '').trim());
    if (nextEmptyIdx === -1) {
      setIsScanningSerial(false);
      scanInputRef.current?.blur();
      showToast(
        `All ${slotCount} serial numbers scanned (${cleaned} added to Unit #${targetIdx + 1}). Scanning complete!`,
        'success'
      );
    } else {
      // Automatically continue series scanning for the next unit
      setIsScanningSerial(true);
      requestAnimationFrame(() => scanInputRef.current?.focus());
      showToast(
        `Unit #${targetIdx + 1} added (${cleaned}) — ready to scan Unit #${nextEmptyIdx + 1} of ${slotCount}.${
          hit ? ` Matched ${hit.name}.` : ''
        }`,
        'success'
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
    setIsScanningSerial(true);
    scanInputRef.current?.focus();
    showToast(
      `Series scanning started — scan Unit #${serialStats.nextEmptyIndex + 1} of ${slotCount}. Auto-advances after each scan.`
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

  const handleGenerateUniqueSerials = () => {
    if (slotCount === 0) {
      showToast('Enter a Quantity greater than 0 to generate serial numbers.', 'error');
      return;
    }

    const basePrefix =
      serialPrefix.trim().toUpperCase().replace(/[^A-Z0-9-]+/g, '') ||
      buildDefaultPrefix(form.brand, form.modelNo, form.productName);

    const usedSet = new Set(existingCatalogSerials);
    const next = [...serialNumbers];

    // Keep any already-entered unique serials? Replace empty slots first, or fill all if requested
    next.forEach((val) => {
      const cleaned = String(val || '').trim().toUpperCase();
      if (cleaned) usedSet.add(cleaned);
    });

    const dateTag = new Date().toISOString().slice(2, 7).replace('-', ''); // e.g. 2612
    let seq = 1;
    let generatedCount = 0;

    for (let i = 0; i < slotCount; i += 1) {
      if (String(next[i] || '').trim()) continue;
      let candidate = '';
      do {
        candidate = `${basePrefix}-${dateTag}-${String(seq).padStart(4, '0')}`;
        seq += 1;
      } while (usedSet.has(candidate.toUpperCase()));
      usedSet.add(candidate.toUpperCase());
      next[i] = candidate;
      generatedCount += 1;
    }

    // If every slot was already filled, regenerate a fresh unique set for all slots
    if (generatedCount === 0) {
      const freshUsed = new Set(existingCatalogSerials);
      for (let i = 0; i < slotCount; i += 1) {
        let candidate = '';
        do {
          candidate = `${basePrefix}-${dateTag}-${String(seq).padStart(4, '0')}`;
          seq += 1;
        } while (freshUsed.has(candidate.toUpperCase()));
        freshUsed.add(candidate.toUpperCase());
        next[i] = candidate;
      }
      generatedCount = slotCount;
    }

    setSerialNumbers(next);
    setMatchedProductHint(null);
    showToast(
      `Generated ${generatedCount} unique serial ${
        generatedCount === 1 ? 'number' : 'numbers'
      } (${basePrefix}-${dateTag}-...).`,
      'success'
    );
  };

  const handleClearAllSerials = () => {
    clearScanTimer();
    setIsScanningSerial(false);
    setScanInput('');
    setMatchedProductHint(null);
    setSerialNumbers(Array(slotCount).fill(''));
  };

  const addBillFiles = (fileList) => {
    const incoming = Array.from(fileList || []);
    if (incoming.length === 0) return;

    const added = incoming.map((file) => ({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name: file.name,
      size: file.size,
      mimeType: file.type || 'application/octet-stream',
      previewUrl: URL.createObjectURL(file),
    }));

    setBillFiles((prev) => [...prev, ...added]);
    showToast(
      `Attached ${added.length} ${added.length === 1 ? 'file' : 'files'}.`,
      'success'
    );
  };

  const handleBillFileChange = (e) => {
    addBillFiles(e.target.files);
    e.target.value = '';
  };

  const handleBillDrop = (e) => {
    e.preventDefault();
    setIsDraggingBill(false);
    addBillFiles(e.dataTransfer?.files);
  };

  const handleRemoveBillFile = (id) => {
    setBillFiles((prev) => {
      const target = prev.find((f) => f.id === id);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((f) => f.id !== id);
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.productName.trim()) {
      showToast('Please enter a Product Name before submitting.', 'error');
      return;
    }

    if (slotCount <= 0) {
      showToast('Quantity must be at least 1.', 'error');
      return;
    }

    if (serialStats.hasDuplicates) {
      showToast('Each item must have a different serial number. Fix duplicates first.', 'error');
      return;
    }

    const cleanedSerials = serialNumbers
      .map((sn) => String(sn || '').trim())
      .filter(Boolean);

    if (cleanedSerials.length !== slotCount) {
      showToast(
        `Please add all ${slotCount} serial numbers (${cleanedSerials.length}/${slotCount} added) or click Generate.`,
        'error'
      );
      return;
    }

    const created = addProduct({
      name: form.productName.trim(),
      brand: form.brand.trim() || 'Generic',
      modelNo: form.modelNo.trim() || 'STD-01',
      serialNo: cleanedSerials[0],
      serialNumbers: cleanedSerials,
      unit: form.unit,
      qty: qtyCount,
      hsnCode: form.hsnCode.trim() || '84716090',
      gstPct: parseFloat(form.igstPct) || 0,
      purchasedPrice: parseFloat(form.landingCost) || 0,
      sellPrice: parseFloat(form.gstExclusiveRate) || 0,
      mrp: parseFloat(form.mrp) || parseFloat(form.gstInclusiveRate) || 0,
      discountPct: parseFloat(form.discountPct) || 0,
      warrantyPeriod: form.warrantyPeriod.trim(),
      barcode: form.qrCode.trim() || undefined,
      qrCode: form.qrCode.trim() || undefined,
      vendorName: form.vendor,
      billAttachments: billFiles.map(({ name, size, mimeType }) => ({
        name,
        size,
        mimeType,
      })),
    });

    const billNote =
      billFiles.length > 0
        ? ` • ${billFiles.length} bill ${billFiles.length === 1 ? 'file' : 'files'} attached`
        : '';
    showToast(
      `Product Added (${created.id}): ${created.name} • ${created.qty} ${created.unit} with ${cleanedSerials.length} unique serial numbers${billNote}.`,
      'success'
    );
  };

  const defaultPrefixPlaceholder = buildDefaultPrefix(
    form.brand,
    form.modelNo,
    form.productName
  );

  return (
    <div className="pe-page">
      {/* Header Row */}
      <div className="pe-top-row">
        <div>
          <button
            type="button"
            className="sl-back-btn"
            style={{ marginBottom: '10px' }}
            onClick={() => navigate('/purchase/invoice')}
          >
            <ArrowLeft size={14} />
            <span>Back to Purchase Invoice</span>
          </button>
          <h1 className="pe-heading">New Product Entry</h1>
          <p className="pe-subtext">
            Add new products to purchase entries. Requests go directly to Admin&apos;s Approval Inbox.
            <br />
            Once approved, inventory &amp; stock reports update automatically.
          </p>
        </div>
      </div>

      {toast.msg && (
        <div className={`pe-toast${toast.type ? ` is-${toast.type}` : ''}`}>
          {toast.msg}
        </div>
      )}

      {/* Main White Card */}
      <form className="pe-surface" onSubmit={handleSubmit}>
        {/* Row 1: Product Name, Brand, Model No */}
        <div className="pe-row-3">
          <div className="pe-col">
            <label className="pe-field-label">1. Product Name *</label>
            <input
              type="text"
              className="pe-control"
              placeholder="e.g. Epson TM-T82III Thermal Printer"
              value={form.productName}
              onChange={(e) => setForm({ ...form, productName: e.target.value })}
            />
          </div>

          <div className="pe-col">
            <label className="pe-field-label">2. Brand *</label>
            <input
              type="text"
              className="pe-control"
              placeholder="e.g. Epson"
              value={form.brand}
              onChange={(e) => setForm({ ...form, brand: e.target.value })}
            />
          </div>

          <div className="pe-col">
            <label className="pe-field-label">3. Model No</label>
            <input
              type="text"
              className="pe-control"
              placeholder="e.g. TM-T82III-USB"
              value={form.modelNo}
              onChange={(e) => setForm({ ...form, modelNo: e.target.value })}
            />
          </div>
        </div>

        {/* Row 2: HSN Code, Unit, Quantity */}
        <div className="pe-row-3">
          <div className="pe-col">
            <label className="pe-field-label">4. HSN Code *</label>
            <input
              type="text"
              className="pe-control"
              placeholder="e.g. 84433290"
              value={form.hsnCode}
              onChange={(e) => setForm({ ...form, hsnCode: e.target.value })}
            />
          </div>

          <div className="pe-col">
            <label className="pe-field-label">5. Unit *</label>
            <select
              className="pe-control"
              value={form.unit}
              onChange={(e) => setForm({ ...form, unit: e.target.value })}
            >
              <option value="Pcs">Pcs</option>
              <option value="Box">Box</option>
              <option value="Set">Set</option>
              <option value="Nos">Nos</option>
              <option value="Kg">Kg</option>
            </select>
          </div>

          <div className="pe-col">
            <label className="pe-field-label">6. Quantity *</label>
            <input
              type="number"
              min="1"
              max={MAX_SERIAL_SLOTS}
              className="pe-control"
              value={form.qty}
              onChange={(e) => setForm({ ...form, qty: e.target.value })}
            />
          </div>
        </div>

        {/* Per-Unit Serial Numbers Section (Based on Quantity) */}
        <div className="pe-serial-panel">
          <div className="pe-serial-panel-head">
            <div>
              <div className="pe-serial-panel-title">
                7. Serial Numbers ({slotCount} {slotCount === 1 ? 'Unit' : 'Units'})
              </div>
              <div className="pe-serial-panel-sub">
                Each item requires its own unique serial number — scan existing labels via device or auto-generate unique numbers.
              </div>
            </div>

            <div className="pe-serial-head-right">
              <span
                className={`pe-serial-count-pill${
                  serialStats.hasDuplicates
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

          {/* Mode Toggle: Scan Existing vs Auto-Generate */}
          <div className="pe-serial-mode-bar">
            <div className="pe-serial-seg" role="group" aria-label="Serial number entry mode">
              <button
                type="button"
                className={`pe-serial-seg-btn${serialMode === 'scan' ? ' is-active' : ''}`}
                onClick={() => setSerialMode('scan')}
              >
                <ScanBarcode size={14} />
                <span>Scan / Existing Serials</span>
              </button>
              <button
                type="button"
                className={`pe-serial-seg-btn${serialMode === 'generate' ? ' is-active' : ''}`}
                onClick={() => {
                  setIsScanningSerial(false);
                  setSerialMode('generate');
                }}
              >
                <Sparkles size={14} />
                <span>Auto-Generate Serials</span>
              </button>
            </div>

            {serialMode === 'scan' ? (
              <div className="pe-serial-action-bar">
                <input
                  ref={scanInputRef}
                  type="text"
                  className={`pe-control pe-serial-capture-input${
                    isScanningSerial ? ' is-scanning' : ''
                  }`}
                  placeholder={
                    serialStats.allFilled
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
                  className={`pe-serial-scan-btn${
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
            ) : (
              <div className="pe-serial-action-bar">
                <input
                  type="text"
                  className="pe-control pe-serial-prefix-input"
                  placeholder={`Prefix (default: ${defaultPrefixPlaceholder})`}
                  value={serialPrefix}
                  onChange={(e) => setSerialPrefix(e.target.value.toUpperCase())}
                />
                <button
                  type="button"
                  className="pe-serial-gen-btn"
                  disabled={slotCount === 0}
                  onClick={handleGenerateUniqueSerials}
                >
                  <Sparkles size={14} />
                  <span>
                    {serialStats.allFilled
                      ? `Regenerate ${slotCount} Serials`
                      : `Generate ${slotCount - serialStats.filledCount} Unique`}
                  </span>
                </button>
              </div>
            )}
          </div>

          {/* Optional Existing Product Match Banner */}
          {matchedProductHint && (
            <div className="pe-serial-match-banner">
              <span>
                Scanned serial matched existing catalog item:{' '}
                <strong>{matchedProductHint.name}</strong> ({matchedProductHint.id})
              </span>
              <div className="pe-serial-match-actions">
                <button
                  type="button"
                  className="pe-serial-fill-btn"
                  onClick={() => handleFillFromExisting(matchedProductHint)}
                >
                  Fill Product Details
                </button>
                <button
                  type="button"
                  className="pe-serial-dismiss-btn"
                  onClick={() => setMatchedProductHint(null)}
                  aria-label="Dismiss match notice"
                >
                  <X size={13} />
                </button>
              </div>
            </div>
          )}

          {isScanningSerial && (
            <div className="pe-serial-hint is-active">
              Series scanning active — scanning Unit #{serialStats.nextEmptyIndex + 1} of {slotCount} (automatically advances to next unit after each scan).
            </div>
          )}

          {qtyCount > MAX_SERIAL_SLOTS && (
            <div className="pe-serial-hint is-match">
              Showing first {MAX_SERIAL_SLOTS} serial slots for performance.
            </div>
          )}

          {/* Individual Per-Unit Serial Grid */}
          {slotCount === 0 ? (
            <div className="pe-serial-empty">
              Enter a Quantity (e.g., 10) above to create serial number slots for each unit.
            </div>
          ) : (
            <div className="pe-serial-grid">
              {serialNumbers.map((sn, idx) => {
                const cleaned = String(sn || '').trim().toUpperCase();
                const isDup = cleaned !== '' && serialStats.duplicates.has(cleaned);
                const isTarget =
                  isScanningSerial &&
                  serialMode === 'scan' &&
                  idx === serialStats.nextEmptyIndex;
                return (
                  <div
                    key={idx}
                    className={`pe-serial-slot${
                      isDup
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
                    {isDup && (
                      <span className="pe-serial-dup-icon" title="Duplicate serial number">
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

        {/* Row 3: Discount & Warranty */}
        <div className="pe-row-2">
          <div className="pe-col">
            <label className="pe-field-label">8. Discount (%)</label>
            <input
              type="number"
              className="pe-control"
              value={form.discountPct}
              onChange={(e) => setForm({ ...form, discountPct: e.target.value })}
            />
          </div>

          <div className="pe-col">
            <label className="pe-field-label">9. Warranty Period</label>
            <input
              type="text"
              className="pe-control"
              placeholder="e.g. 1 Year"
              value={form.warrantyPeriod}
              onChange={(e) => setForm({ ...form, warrantyPeriod: e.target.value })}
            />
          </div>
        </div>

        {/* Row 4: 10. Supplier / Vendor Name */}
        <div className="pe-col">
          <div className="pe-vendor-head">
            <label className="pe-field-label">10. Supplier / Vendor Name *</label>
            <button
              type="button"
              className="pe-vendor-link"
              onClick={() => showToast('Demo: Opens Add / Manage Vendors modal')}
            >
              + Add / Manage Vendors
            </button>
          </div>
          <select
            className="pe-control"
            value={form.vendor}
            onChange={(e) => setForm({ ...form, vendor: e.target.value })}
          >
            {vendorOptions.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
        </div>

        {/* Row 5: Small Bill / Invoice Upload Section */}
        <div className="pe-col">
          <label className="pe-field-label">
            11. Upload Bill / Invoice (PDF, Image, or Document)
          </label>
          <div
            className={`pe-bill-upload-box${isDraggingBill ? ' is-dragover' : ''}`}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDraggingBill(true);
            }}
            onDragLeave={() => setIsDraggingBill(false)}
            onDrop={handleBillDrop}
          >
            <input
              ref={billFileInputRef}
              type="file"
              multiple
              accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx,.xls,.xlsx,image/*,application/pdf"
              className="pe-bill-hidden-input"
              onChange={handleBillFileChange}
            />

            <div className="pe-bill-upload-row">
              <div className="pe-bill-upload-info">
                <span className="pe-bill-upload-icon">
                  <Upload size={14} />
                </span>
                <div>
                  <div className="pe-bill-upload-title">
                    Drop purchase bill here or browse file
                  </div>
                  <div className="pe-bill-upload-sub">
                    Supports PDF, JPG, PNG, DOC, XLSX (multiple files allowed)
                  </div>
                </div>
              </div>

              <button
                type="button"
                className="pe-bill-browse-btn"
                onClick={() => billFileInputRef.current?.click()}
              >
                <Upload size={13} />
                <span>Choose File</span>
              </button>
            </div>

            {billFiles.length > 0 && (
              <div className="pe-bill-file-list">
                {billFiles.map((file) => (
                  <div key={file.id} className="pe-bill-file-chip">
                    <FileText size={13} className="pe-bill-file-icon" />
                    <span className="pe-bill-file-name" title={file.name}>
                      {file.name}
                    </span>
                    <span className="pe-bill-file-size">
                      {formatFileSize(file.size)}
                    </span>
                    <a
                      href={file.previewUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="pe-bill-file-action"
                      title="Open file"
                    >
                      <ExternalLink size={12} />
                    </a>
                    <button
                      type="button"
                      className="pe-bill-file-action is-remove"
                      onClick={() => handleRemoveBillFile(file.id)}
                      aria-label={`Remove ${file.name}`}
                    >
                      <X size={13} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Tax & Pricing Panel */}
        <div className="pe-tax-panel">
          <div className="pe-tax-top">
            <span className="pe-tax-heading">
              PRODUCT TAX &amp; PRICING CONFIGURATION (4-DECIMAL PRECISION • PER UNIT)
            </span>
            <span className="pe-tax-badge">Per Unit • GST Only • Bidirectional Math</span>
          </div>

          <div className="pe-row-3">
            <div className="pe-col">
              <label className="pe-field-label">IGST % (Slab / Custom)</label>
              <select
                className="pe-control"
                value={form.igstPct}
                onChange={(e) => onIgstChange(e.target.value)}
              >
                <option value="0">0%</option>
                <option value="5">5%</option>
                <option value="12">12%</option>
                <option value="18">18%</option>
                <option value="28">28%</option>
                {!['0', '5', '12', '18', '28'].includes(String(form.igstPct)) && (
                  <option value={form.igstPct}>{form.igstPct}% (Custom)</option>
                )}
              </select>
            </div>

            <div className="pe-col">
              <label className="pe-field-label">CGST %</label>
              <input
                type="number"
                min="0"
                step="any"
                inputMode="decimal"
                className="pe-control pe-no-spinner"
                placeholder="0"
                value={form.cgstPct}
                onChange={(e) => onCgstChange(e.target.value)}
                onWheel={preventWheelStep}
              />
            </div>

            <div className="pe-col">
              <label className="pe-field-label">SGST %</label>
              <input
                type="number"
                min="0"
                step="any"
                inputMode="decimal"
                className="pe-control pe-no-spinner"
                placeholder="0"
                value={form.sgstPct}
                onChange={(e) => onSgstChange(e.target.value)}
                onWheel={preventWheelStep}
              />
            </div>
          </div>

          <div className="pe-row-3">
            <div className="pe-col">
              <label className="pe-field-label">
                Purchased Amount / Landing Cost (₹ / Unit) *
              </label>
              <input
                type="number"
                step="any"
                inputMode="decimal"
                className="pe-control pe-no-spinner"
                placeholder="0.0000"
                value={form.landingCost}
                onChange={(e) => onLandingCostChange(e.target.value)}
                onWheel={preventWheelStep}
              />
            </div>

            <div className="pe-col">
              <label className="pe-field-label">Margin %</label>
              <input
                type="number"
                step="any"
                inputMode="decimal"
                className="pe-control pe-no-spinner"
                placeholder="15"
                value={form.marginPct}
                onChange={(e) => onMarginPctChange(e.target.value)}
                onWheel={preventWheelStep}
              />
            </div>

            <div className="pe-col">
              <label className="pe-field-label">Margin Amount (₹ / Unit)</label>
              <input
                type="number"
                step="any"
                inputMode="decimal"
                className="pe-control pe-no-spinner"
                placeholder="0.0000"
                value={form.marginAmount}
                onChange={(e) => onMarginAmountChange(e.target.value)}
                onWheel={preventWheelStep}
              />
            </div>
          </div>

          <div className="pe-row-3">
            <div className="pe-col">
              <label className="pe-field-label">GST Exclusive Rate (₹ / Unit) *</label>
              <input
                type="number"
                step="any"
                inputMode="decimal"
                className="pe-control pe-no-spinner"
                placeholder="0.0000"
                value={form.gstExclusiveRate}
                onChange={(e) => onGstExclusiveChange(e.target.value)}
                onWheel={preventWheelStep}
              />
            </div>

            <div className="pe-col">
              <label className="pe-field-label">GST Inclusive Rate (₹ / Unit)</label>
              <input
                type="number"
                step="any"
                inputMode="decimal"
                className="pe-control pe-no-spinner"
                placeholder="0.0000"
                value={form.gstInclusiveRate}
                onChange={(e) => onGstInclusiveChange(e.target.value)}
                onWheel={preventWheelStep}
              />
            </div>

            <div className="pe-col">
              <label className="pe-field-label">M.R.P (₹ / Unit) *</label>
              <input
                type="number"
                step="any"
                inputMode="decimal"
                className="pe-control pe-no-spinner"
                placeholder="0.0000"
                value={form.mrp}
                onChange={(e) => setForm({ ...form, mrp: e.target.value })}
                onWheel={preventWheelStep}
              />
            </div>
          </div>

          <div className="pe-tax-footer is-stacked">
            <div className="pe-tax-summary-row tabular-nums">
              <span className="pe-tax-row-tag">Per Unit</span>
              <div className="pe-tax-summary-items">
                <span>
                  Taxable (after {discNum}% disc): <strong>₹{fmt4(taxableUnit)}</strong>
                </span>
                <span className="pe-divider">|</span>
                <span>
                  Margin ({marginPctNum}%): <strong>₹{fmt4(marginAmtUnit)}</strong>
                </span>
                <span className="pe-divider">|</span>
                <span>
                  CGST ({cgst}%): <strong>₹{fmt4(cgstAmt)}</strong>
                </span>
                <span className="pe-divider">|</span>
                <span>
                  SGST ({sgst}%): <strong>₹{fmt4(sgstAmt)}</strong>
                </span>
                <span className="pe-divider">|</span>
                <span className="pe-final-price">
                  Final Unit Price (incl. Tax): <strong>₹{fmt4(finalUnitPrice)}</strong>
                </span>
              </div>
            </div>

            <div className="pe-tax-summary-divider" />

            <div className="pe-tax-summary-row is-total tabular-nums">
              <span className="pe-tax-row-tag is-total">
                Total ({totalMultiplier} {totalMultiplier === 1 ? 'Unit' : 'Units'})
              </span>
              <div className="pe-tax-summary-items">
                <span>
                  Total Purchase Cost: <strong>₹{fmt4(totalPurchaseCost)}</strong>
                </span>
                <span className="pe-divider">|</span>
                <span>
                  Total Taxable: <strong>₹{fmt4(totalTaxable)}</strong>
                </span>
                <span className="pe-divider">|</span>
                <span>
                  Total Margin: <strong>₹{fmt4(totalMargin)}</strong>
                </span>
                <span className="pe-divider">|</span>
                <span>
                  Total GST (CGST + SGST): <strong>₹{fmt4(totalGst)}</strong>
                </span>
                <span className="pe-divider">|</span>
                <span className="pe-final-price">
                  Grand Total (incl. Tax): <strong>₹{fmt4(grandTotal)}</strong>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Submit Button */}
        <div className="pe-action-row">
          <button type="submit" className="pe-primary-btn">
            <Send size={15} />
            <span>Send Product Request to Admin</span>
          </button>
        </div>
      </form>
    </div>
  );
}
