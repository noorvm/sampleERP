import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Search,
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  CheckCircle2,
  Printer,
  Download,
  X,
  Package,
  ScanBarcode,
  Camera,
  Truck,
  MapPin,
  Pencil,
} from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SalesBillingTabs from '../common/SalesBillingTabs';
import QrScannerModal from '../common/QrScannerModal';
import {
  lookupLocationByPincode,
  resolveLocationByPincode,
} from '../../data/branchData';

const PAYMENT_MODES = ['Cash', 'UPI', 'Card', 'Bank Transfer', 'Credit'];
const DELIVERY_PAYMENT_MODES = [
  'Cash',
  'UPI',
  'Card',
  'Bank Transfer',
  'Cash on Delivery (COD)',
  'Credit',
];

function round2(n) {
  return Number((Number(n) || 0).toFixed(2));
}

export default function NewBill() {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    products,
    customers,
    branches,
    selectedBranch,
    filterByBranch,
    getBranchName,
    companySettings,
    createSalesBill,
    addDelivery,
  } = useErp();

  const scopedProducts = useMemo(() => filterByBranch(products), [products, filterByBranch]);
  const scopedCustomers = useMemo(() => filterByBranch(customers), [customers, filterByBranch]);

  const [search, setSearch] = useState('');
  const [serialSearch, setSerialSearch] = useState('');
  const [isScanningSerial, setIsScanningSerial] = useState(false);
  const [showCameraScanner, setShowCameraScanner] = useState(false);
  const [scanFeedback, setScanFeedback] = useState({ type: '', msg: '' });
  const serialInputRef = useRef(null);
  const scanIdleTimerRef = useRef(null);
  const scanBurstRef = useRef({ count: 0, lastAt: 0 });
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [billType, setBillType] = useState('GST');
  const [taxMode, setTaxMode] = useState('INTRA'); // INTRA = CGST+SGST, INTER = IGST
  const [customerId, setCustomerId] = useState('');
  const [customerName, setCustomerName] = useState('Walk-in Customer');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerGstin, setCustomerGstin] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [paidInput, setPaidInput] = useState('');
  const [deliveryRequired, setDeliveryRequired] = useState(false);
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [deliveryPhone, setDeliveryPhone] = useState('');
  const [deliveryHouseNo, setDeliveryHouseNo] = useState('');
  const [deliveryArea, setDeliveryArea] = useState('');
  const [deliveryPincode, setDeliveryPincode] = useState('');
  const [deliveryRemainingAddr, setDeliveryRemainingAddr] = useState('');
  const [showWalkInDeliveryModal, setShowWalkInDeliveryModal] = useState(false);
  const [walkInForm, setWalkInForm] = useState({
    houseNo: '',
    area: '',
    pincode: '',
    remainingAddress: '',
    phone: '',
  });
  const [pincodeStatus, setPincodeStatus] = useState('');
  const pincodeAbortRef = useRef(null);
  const [cart, setCart] = useState([]);
  const [sourceQuotationId, setSourceQuotationId] = useState('');
  const [toast, setToast] = useState({ type: '', msg: '' });
  const [generatedBill, setGeneratedBill] = useState(null);

  const showToast = (msg, type = '') => {
    setToast({ msg, type });
    setTimeout(() => setToast({ msg: '', type: '' }), 3500);
  };

  // Pre-fill when converting from a quotation
  useEffect(() => {
    const prefill = location.state?.fromQuotation;
    if (!prefill) return;
    setSourceQuotationId(prefill.id || '');
    setTaxMode(prefill.taxMode || 'INTRA');
    setCustomerId(prefill.customerId || '');
    setCustomerName(prefill.customerName || 'Walk-in Customer');
    setCustomerPhone(prefill.customerPhone || '');
    setCustomerGstin(prefill.customerGstin || '');
    if (Array.isArray(prefill.items)) {
      setCart(
        prefill.items.map((it) => {
          const prod = products.find((p) => p.id === it.productId);
          return {
            productId: it.productId,
            name: it.name || prod?.name || 'Item',
            hsnCode: it.hsnCode || prod?.hsnCode || '',
            unit: it.unit || prod?.unit || 'Pcs',
            maxStock: prod ? Number(prod.qty) : 999,
            purchasedPrice: Number(prod?.purchasedPrice || 0),
            qty: Number(it.qty || 1),
            rate: Number(it.rate ?? prod?.sellPrice ?? 0),
            discountPct: Number(it.discountPct || 0),
            gstPct: Number(it.gstPct ?? prod?.gstPct ?? 18),
            scannedSerials: Array.isArray(it.scannedSerials) ? it.scannedSerials : [],
          };
        })
      );
    }
    showToast(`Loaded quotation ${prefill.id} into New Bill.`, 'success');
    // Clear route state so refresh doesn't re-apply
    navigate(location.pathname, { replace: true, state: null });
  }, [location.state, location.pathname, navigate, products]);

  const categories = useMemo(
    () => ['ALL', ...Array.from(new Set(scopedProducts.map((p) => p.category).filter(Boolean)))],
    [scopedProducts]
  );

  const matchesSerialQuery = (prod, needle) => {
    if (!needle) return true;
    if (String(prod.serialNo || '').toLowerCase().includes(needle)) return true;
    if (Array.isArray(prod.serialNumbers)) {
      return prod.serialNumbers.some((s) =>
        String(s || '').toLowerCase().includes(needle)
      );
    }
    return false;
  };

  const getMatchedSerialLabel = (prod, needle) => {
    if (needle && Array.isArray(prod.serialNumbers)) {
      const hit = prod.serialNumbers.find((s) =>
        String(s || '').toLowerCase().includes(needle)
      );
      if (hit) return hit;
    }
    if (prod.serialNo) {
      const extra =
        Array.isArray(prod.serialNumbers) && prod.serialNumbers.length > 1
          ? ` (+${prod.serialNumbers.length - 1})`
          : '';
      return `${prod.serialNo}${extra}`;
    }
    return '—';
  };

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const sn = serialSearch.trim().toLowerCase();
    return scopedProducts.filter((p) => {
      if (categoryFilter !== 'ALL' && p.category !== categoryFilter) return false;
      if (sn && !matchesSerialQuery(p, sn)) return false;
      if (!q) return true;
      return (
        String(p.name).toLowerCase().includes(q) ||
        String(p.id).toLowerCase().includes(q) ||
        String(p.brand || '').toLowerCase().includes(q) ||
        String(p.hsnCode || '').toLowerCase().includes(q) ||
        matchesSerialQuery(p, q) ||
        String(p.barcode || '').toLowerCase().includes(q)
      );
    });
  }, [scopedProducts, search, serialSearch, categoryFilter]);

  const clearScanTimer = () => {
    if (scanIdleTimerRef.current) {
      clearTimeout(scanIdleTimerRef.current);
      scanIdleTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearScanTimer();
    };
  }, []);

  const findExactSerialMatch = (rawCode) => {
    const sn = String(rawCode || '').trim().toLowerCase();
    if (!sn) return { product: null, serial: '' };

    for (const p of scopedProducts) {
      if (Array.isArray(p.serialNumbers)) {
        const hit = p.serialNumbers.find(
          (s) => String(s || '').trim().toLowerCase() === sn
        );
        if (hit) return { product: p, serial: String(hit).trim() };
      }
      if (String(p.serialNo || '').trim().toLowerCase() === sn) {
        return { product: p, serial: String(p.serialNo).trim() };
      }
    }

    // Fallback: exact barcode or QR code match
    const codeHit = scopedProducts.find((p) => {
      const barcode = String(p.barcode || '').trim().toLowerCase();
      const qrCode = String(p.qrCode || '').trim().toLowerCase();
      return (barcode && barcode === sn) || (qrCode && qrCode === sn);
    });
    if (codeHit) {
      return {
        product: codeHit,
        serial: String(codeHit.serialNo || rawCode).trim(),
      };
    }

    return { product: null, serial: '' };
  };

  const processScannedSerial = (rawValue, { keepFocus = true, allowSinglePartial = false } = {}) => {
    clearScanTimer();
    scanBurstRef.current = { count: 0, lastAt: 0 };

    const cleaned = String(rawValue || '').trim();
    setSerialSearch('');

    if (!cleaned) {
      if (keepFocus) serialInputRef.current?.focus();
      return false;
    }

    const { product: exactProd, serial: exactSerial } = findExactSerialMatch(cleaned);
    let target = exactProd;
    let displaySerial = exactSerial || cleaned;

    if (!target && allowSinglePartial) {
      const needle = cleaned.toLowerCase();
      const partials = scopedProducts.filter((p) => matchesSerialQuery(p, needle));
      if (partials.length === 1) {
        target = partials[0];
        displaySerial = getMatchedSerialLabel(target, needle);
      }
    }

    if (!target) {
      const msg = `No product found for serial no "${cleaned}".`;
      setScanFeedback({ type: 'error', msg });
      showToast(msg, 'error');
      if (keepFocus) requestAnimationFrame(() => serialInputRef.current?.focus());
      return false;
    }

    const serialKey = displaySerial.toLowerCase();
    const alreadyScanned = cart.some(
      (it) =>
        Array.isArray(it.scannedSerials) &&
        it.scannedSerials.some((s) => String(s || '').trim().toLowerCase() === serialKey)
    );
    if (alreadyScanned) {
      const msg = `Serial no "${displaySerial}" (${target.name}) is already added to the bill.`;
      setScanFeedback({ type: 'error', msg });
      showToast(msg, 'error');
      if (keepFocus) requestAnimationFrame(() => serialInputRef.current?.focus());
      return false;
    }

    if (Number(target.qty) <= 0) {
      const msg = `${target.name} (S/N: ${displaySerial}) is out of stock.`;
      setScanFeedback({ type: 'error', msg });
      showToast(msg, 'error');
      if (keepFocus) requestAnimationFrame(() => serialInputRef.current?.focus());
      return false;
    }

    const existingLine = cart.find((it) => it.productId === target.id);
    if (existingLine && existingLine.qty >= Number(target.qty)) {
      const msg = `Only ${target.qty} ${target.unit} of ${target.name} available in stock.`;
      setScanFeedback({ type: 'error', msg });
      showToast(msg, 'error');
      if (keepFocus) requestAnimationFrame(() => serialInputRef.current?.focus());
      return false;
    }

    setCart((prev) => {
      const existing = prev.find((it) => it.productId === target.id);
      if (existing) {
        if (existing.qty >= Number(target.qty)) return prev;
        const nextSerials = Array.isArray(existing.scannedSerials)
          ? [...existing.scannedSerials, displaySerial]
          : [displaySerial];
        return prev.map((it) =>
          it.productId === target.id
            ? { ...it, qty: it.qty + 1, scannedSerials: nextSerials }
            : it
        );
      }
      return [
        ...prev,
        {
          productId: target.id,
          name: target.name,
          hsnCode: target.hsnCode || '',
          unit: target.unit || 'Pcs',
          maxStock: Number(target.qty),
          purchasedPrice: Number(target.purchasedPrice || 0),
          qty: 1,
          rate: Number(target.sellPrice || 0),
          discountPct: 0,
          gstPct: Number(target.gstPct ?? 18),
          scannedSerials: [displaySerial],
        },
      ];
    });

    const msg = `Added ${target.name} (S/N: ${displaySerial}) to bill.`;
    setScanFeedback({ type: 'success', msg });
    showToast(msg, 'success');
    if (keepFocus) requestAnimationFrame(() => serialInputRef.current?.focus());
    return true;
  };

  const handleToggleSerialScan = () => {
    if (isScanningSerial) {
      clearScanTimer();
      scanBurstRef.current = { count: 0, lastAt: 0 };
      setIsScanningSerial(false);
      serialInputRef.current?.blur();
      return;
    }

    scanBurstRef.current = { count: 0, lastAt: 0 };
    setIsScanningSerial(true);

    if (serialSearch.trim()) {
      const matched = processScannedSerial(serialSearch, {
        keepFocus: true,
        allowSinglePartial: true,
      });
      if (matched) return;
    }

    setScanFeedback({
      type: 'info',
      msg: 'Serial scanning active — scan each serial number to add products automatically.',
    });
    requestAnimationFrame(() => serialInputRef.current?.focus());
  };

  const handleSerialInputChange = (e) => {
    const val = e.target.value;
    setSerialSearch(val);

    if (!isScanningSerial || !val.trim()) {
      clearScanTimer();
      return;
    }

    const now = Date.now();
    const prevBurst = scanBurstRef.current;
    if (now - prevBurst.lastAt < 80) {
      scanBurstRef.current = { count: prevBurst.count + 1, lastAt: now };
    } else {
      scanBurstRef.current = { count: 1, lastAt: now };
    }

    clearScanTimer();
    const { product: exactProd } = findExactSerialMatch(val);
    if (exactProd) {
      // Short debounce so a shorter serial prefix never fires prematurely
      scanIdleTimerRef.current = setTimeout(() => {
        processScannedSerial(val, { keepFocus: true });
      }, 220);
      return;
    }

    // Hardware barcode scanner burst detection (even without Enter suffix)
    if (scanBurstRef.current.count >= 4 && val.trim().length >= 4) {
      scanIdleTimerRef.current = setTimeout(() => {
        processScannedSerial(val, { keepFocus: true });
      }, 280);
    }
  };

  const handleSerialSearchKeyDown = (e) => {
    if (e.key !== 'Enter' && !(e.key === 'Tab' && isScanningSerial && serialSearch.trim())) {
      return;
    }
    if (e.key === 'Enter') e.preventDefault();
    const raw = serialSearch.trim();
    if (!raw) return;
    processScannedSerial(raw, {
      keepFocus: isScanningSerial,
      allowSinglePartial: true,
    });
  };

  const handleSerialPaste = (e) => {
    if (!isScanningSerial) return;
    const pasted = e.clipboardData?.getData('text') || '';
    if (!pasted.trim()) return;
    e.preventDefault();
    processScannedSerial(pasted, { keepFocus: true });
  };

  const handleCameraSerialScan = (code) => {
    setShowCameraScanner(false);
    const cleaned = String(code || '').trim();
    if (!cleaned) return;
    processScannedSerial(cleaned, { keepFocus: false });
  };

  const removeScannedSerialFromCart = (productId, serialToRemove) => {
    setCart((prev) =>
      prev
        .map((it) => {
          if (it.productId !== productId) return it;
          const nextSerials = (it.scannedSerials || []).filter((s) => s !== serialToRemove);
          const nextQty = it.qty - 1;
          if (nextQty <= 0) return null;
          return { ...it, qty: nextQty, scannedSerials: nextSerials };
        })
        .filter(Boolean)
    );
  };

  const formatCustomerAddress = (cust) => {
    if (!cust) return '';
    const parts = [cust.address, cust.city, cust.state].filter(Boolean);
    return parts.join(', ');
  };

  const openWalkInDeliveryPopup = () => {
    setWalkInForm({
      houseNo: deliveryHouseNo,
      area: deliveryArea,
      pincode: deliveryPincode,
      remainingAddress: deliveryRemainingAddr,
      phone: deliveryPhone || customerPhone || '',
    });
    setPincodeStatus('');
    setShowWalkInDeliveryModal(true);
  };

  const handleWalkInPincodeChange = async (rawValue) => {
    const cleanCode = rawValue.replace(/\D/g, '').slice(0, 6);
    setWalkInForm((prev) => ({ ...prev, pincode: cleanCode }));

    if (pincodeAbortRef.current) {
      pincodeAbortRef.current.abort();
      pincodeAbortRef.current = null;
    }

    if (cleanCode.length < 6) {
      setPincodeStatus('');
      return;
    }

    const localMatch = resolveLocationByPincode('India', cleanCode);
    if (localMatch.found) {
      const stripped = String(localMatch.address || '').replace(/\s*-\s*\d{6}$/, '');
      setWalkInForm((prev) => ({ ...prev, remainingAddress: stripped }));
      setPincodeStatus('Auto-filled');
      return;
    }

    const controller = new AbortController();
    pincodeAbortRef.current = controller;
    setPincodeStatus('Fetching...');
    const remoteMatch = await lookupLocationByPincode('India', cleanCode, controller.signal);
    if (controller.signal.aborted) return;

    if (remoteMatch.found) {
      const stripped = String(remoteMatch.address || '').replace(/\s*-\s*\d{6}$/, '');
      setWalkInForm((prev) => ({ ...prev, remainingAddress: stripped }));
      setPincodeStatus('Auto-filled');
    } else {
      setPincodeStatus('Not found — enter manually');
    }
  };

  const handleSaveWalkInDelivery = (e) => {
    e.preventDefault();
    const houseNo = walkInForm.houseNo.trim();
    const area = walkInForm.area.trim();
    const pincode = walkInForm.pincode.trim();
    const remainingAddress = walkInForm.remainingAddress.trim();
    const phone = walkInForm.phone.trim();

    if (!houseNo || !area || !pincode || !phone) {
      showToast('Please enter house no, area, pincode, and phone number.', 'error');
      return;
    }

    const combined = [houseNo, area, remainingAddress].filter(Boolean).join(', ');
    const fullAddress =
      pincode && !combined.includes(pincode) ? `${combined} - ${pincode}` : combined;

    setDeliveryHouseNo(houseNo);
    setDeliveryArea(area);
    setDeliveryPincode(pincode);
    setDeliveryRemainingAddr(remainingAddress);
    setDeliveryAddress(fullAddress);
    setDeliveryPhone(phone);
    if (!customerPhone) {
      setCustomerPhone(phone);
    }
    setDeliveryRequired(true);
    setShowWalkInDeliveryModal(false);
  };

  const handleCancelWalkInDelivery = () => {
    setShowWalkInDeliveryModal(false);
    if (!deliveryAddress.trim()) {
      setDeliveryRequired(false);
      if (paymentMethod === 'Cash on Delivery (COD)') {
        setPaymentMethod('Cash');
        setPaidInput('');
      }
    }
  };

  const handleDeliveryCheckboxChange = (checked) => {
    if (!checked) {
      setDeliveryRequired(false);
      if (paymentMethod === 'Cash on Delivery (COD)') {
        setPaymentMethod('Cash');
        setPaidInput('');
      }
      return;
    }

    if (customerId) {
      const found = customers.find((c) => c.id === customerId);
      const custAddr = formatCustomerAddress(found);
      const custPhone = found?.phone || customerPhone || '';
      setDeliveryAddress(custAddr);
      setDeliveryPhone(custPhone);
      setDeliveryHouseNo('');
      setDeliveryArea('');
      setDeliveryPincode('');
      setDeliveryRemainingAddr('');
      setDeliveryRequired(true);
      if (!custAddr) {
        openWalkInDeliveryPopup();
      }
    } else {
      setDeliveryRequired(true);
      openWalkInDeliveryPopup();
    }
  };

  useEffect(() => {
    return () => {
      if (pincodeAbortRef.current) pincodeAbortRef.current.abort();
    };
  }, []);

  const handleSelectCustomer = (id) => {
    setCustomerId(id);
    if (!id) {
      setCustomerName('Walk-in Customer');
      setCustomerPhone('');
      setCustomerGstin('');
      setDeliveryAddress('');
      setDeliveryPhone('');
      setDeliveryHouseNo('');
      setDeliveryArea('');
      setDeliveryPincode('');
      setDeliveryRemainingAddr('');
      if (deliveryRequired) {
        openWalkInDeliveryPopup();
      }
      return;
    }
    const found = customers.find((c) => c.id === id);
    if (!found) return;
    setCustomerName(found.name);
    setCustomerPhone(found.phone || '');
    setCustomerGstin(found.gstin || '');
    const custAddr = formatCustomerAddress(found);
    if (custAddr) {
      setDeliveryAddress(custAddr);
    }
    setDeliveryPhone(found.phone || '');
    setDeliveryHouseNo('');
    setDeliveryArea('');
    setDeliveryPincode('');
    setDeliveryRemainingAddr('');
    if (found.state && found.state.toLowerCase() !== 'kerala') {
      setTaxMode('INTER');
    } else {
      setTaxMode('INTRA');
    }
  };

  const addToCart = (prod) => {
    if (Number(prod.qty) <= 0) {
      showToast(`${prod.name} is out of stock.`, 'error');
      return;
    }
    setCart((prev) => {
      const existing = prev.find((it) => it.productId === prod.id);
      if (existing) {
        if (existing.qty >= Number(prod.qty)) {
          showToast(`Only ${prod.qty} ${prod.unit} available in stock.`, 'error');
          return prev;
        }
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
          maxStock: Number(prod.qty),
          purchasedPrice: Number(prod.purchasedPrice || 0),
          qty: 1,
          rate: Number(prod.sellPrice || 0),
          discountPct: 0,
          gstPct: Number(prod.gstPct ?? 18),
          scannedSerials: [],
        },
      ];
    });
  };

  const updateCartItem = (productId, field, rawValue) => {
    setCart((prev) =>
      prev.map((it) => {
        if (it.productId !== productId) return it;
        if (field === 'qty') {
          const val = Math.max(1, Number(rawValue) || 1);
          const capped = Math.min(it.maxStock, val);
          return { ...it, qty: capped };
        }
        if (field === 'discountPct') {
          const val = Math.min(100, Math.max(0, Number(rawValue) || 0));
          return { ...it, discountPct: val };
        }
        const val = Math.max(0, Number(rawValue) || 0);
        return { ...it, [field]: val };
      })
    );
  };

  const removeFromCart = (productId) => {
    setCart((prev) => prev.filter((it) => it.productId !== productId));
  };

  // Calculations
  const summary = useMemo(() => {
    let grossAmount = 0;
    let discountAmount = 0;
    let subtotal = 0;
    let gstAmount = 0;
    let marginGained = 0;

    const computedItems = cart.map((it) => {
      const lineGross = round2(it.qty * it.rate);
      const lineDisc = round2((lineGross * it.discountPct) / 100);
      const lineTaxable = round2(lineGross - lineDisc);
      const effGstPct = billType === 'GST' ? Number(it.gstPct || 0) : 0;
      const lineTax = round2((lineTaxable * effGstPct) / 100);
      const lineTotal = round2(lineTaxable + lineTax);
      const lineCost = round2(it.qty * (it.purchasedPrice || 0));

      grossAmount += lineGross;
      discountAmount += lineDisc;
      subtotal += lineTaxable;
      gstAmount += lineTax;
      marginGained += lineTaxable - lineCost;

      return {
        ...it,
        effGstPct,
        taxableAmount: lineTaxable,
        discountAmount: lineDisc,
        taxAmount: lineTax,
        totalAmount: lineTotal,
      };
    });

    const totalAmount = round2(subtotal + gstAmount);
    const cgstAmount = taxMode === 'INTRA' ? round2(gstAmount / 2) : 0;
    const sgstAmount = taxMode === 'INTRA' ? round2(gstAmount - cgstAmount) : 0;
    const igstAmount = taxMode === 'INTER' ? round2(gstAmount) : 0;

    return {
      computedItems,
      grossAmount: round2(grossAmount),
      discountAmount: round2(discountAmount),
      subtotal: round2(subtotal),
      cgstAmount,
      sgstAmount,
      igstAmount,
      gstAmount: round2(gstAmount),
      totalAmount,
      marginGained: round2(marginGained),
    };
  }, [cart, billType, taxMode]);

  const isDeferredPayment =
    paymentMethod === 'Credit' || paymentMethod === 'Cash on Delivery (COD)';

  const effectivePaid = isDeferredPayment
    ? paidInput === ''
      ? 0
      : Number(paidInput) || 0
    : paidInput === ''
    ? summary.totalAmount
    : Number(paidInput) || 0;

  const balanceDue = Math.max(0, round2(summary.totalAmount - effectivePaid));

  const handlePaymentMethodChange = (mode) => {
    setPaymentMethod(mode);
    if (mode === 'Credit' || mode === 'Cash on Delivery (COD)') {
      setPaidInput('0');
    } else {
      setPaidInput('');
    }
  };

  const handleClearBill = () => {
    clearScanTimer();
    setCart([]);
    setSerialSearch('');
    setIsScanningSerial(false);
    setScanFeedback({ type: '', msg: '' });
    setCustomerId('');
    setCustomerName('Walk-in Customer');
    setCustomerPhone('');
    setCustomerGstin('');
    setPaymentMethod('Cash');
    setPaidInput('');
    setDeliveryRequired(false);
    setDeliveryAddress('');
    setDeliveryPhone('');
    setDeliveryHouseNo('');
    setDeliveryArea('');
    setDeliveryPincode('');
    setDeliveryRemainingAddr('');
    setShowWalkInDeliveryModal(false);
    setSourceQuotationId('');
  };

  const handleGenerateBill = (e) => {
    e.preventDefault();
    if (cart.length === 0) {
      showToast('Add at least one product to generate a bill.', 'error');
      return;
    }
    if (deliveryRequired && !deliveryAddress.trim()) {
      showToast('Please enter the delivery address before generating the bill.', 'error');
      openWalkInDeliveryPopup();
      return;
    }

    const branchId = branches[0]?.id || 'br-main';
    const trimmedAddress = deliveryAddress.trim();
    const resolvedDeliveryPhone = (deliveryPhone || customerPhone || '').trim();

    const bill = createSalesBill({
      branchId,
      billType,
      taxMode,
      customerId,
      customerName: customerName.trim() || 'Walk-in Customer',
      customerPhone: resolvedDeliveryPhone || customerPhone,
      customerGstin,
      paymentMethod,
      subtotal: summary.subtotal,
      cgstAmount: summary.cgstAmount,
      sgstAmount: summary.sgstAmount,
      igstAmount: summary.igstAmount,
      gstAmount: summary.gstAmount,
      discountAmount: summary.discountAmount,
      totalAmount: summary.totalAmount,
      paidAmount: effectivePaid,
      marginGained: summary.marginGained,
      deliveryRequired,
      deliveryAddress: trimmedAddress,
      deliveryPhone: resolvedDeliveryPhone,
      deliveryHouseNo,
      deliveryArea,
      deliveryPincode,
      items: summary.computedItems,
      quotationId: sourceQuotationId || undefined,
    });

    if (deliveryRequired) {
      const isFullyPaid = effectivePaid >= summary.totalAmount - 0.01;
      const createdDelivery = addDelivery({
        branchId,
        billId: bill.id,
        customerName: bill.customerName,
        customerPhone: resolvedDeliveryPhone,
        location: trimmedAddress,
        houseNo: deliveryHouseNo,
        area: deliveryArea,
        pincode: deliveryPincode,
        deliveryPersonId: '',
        deliveryPersonName: '',
        deliveryPersonPhone: '',
        deliveryPersonRole: '',
        deliverySelected: true,
        approvalStatus: 'Pending',
        scheduledDate: bill.date,
        paymentMode: isFullyPaid
          ? paymentMethod
          : paymentMethod === 'Cash on Delivery (COD)' || paymentMethod === 'Credit'
          ? 'Cash on Delivery (COD)'
          : paymentMethod,
        billAmount: summary.totalAmount,
        paidAmount: effectivePaid,
        paymentStatus: isFullyPaid ? 'Received' : 'Pending',
      });
      showToast(
        `Bill ${bill.id} generated and sent to Delivery Inbox (${createdDelivery.id}) for staff assignment.`,
        'success'
      );
    } else {
      showToast(`Bill ${bill.id} generated successfully! Stock updated.`, 'success');
    }

    setGeneratedBill(bill);
    handleClearBill();
  };

  const handleDownloadBill = (bill) => {
    const lines = [
      `${companySettings.companyName}`,
      `${companySettings.registeredAddress}`,
      `GSTIN: ${companySettings.gstNumber}`,
      '--------------------------------------------------',
      `INVOICE: ${bill.id}   TYPE: ${bill.billType}`,
      `DATE: ${bill.date}      STORE: ${getBranchName(bill.branchId)}`,
      `CUSTOMER: ${bill.customerName}`,
      bill.customerPhone ? `PHONE: ${bill.customerPhone}` : '',
      bill.customerGstin ? `GSTIN: ${bill.customerGstin}` : '',
      `PAYMENT: ${bill.paymentMethod} (${bill.status})`,
      bill.deliveryRequired
        ? `DELIVERY: Yes • Date: ${bill.deliveryDate || bill.date}`
        : '',
      bill.deliveryRequired && bill.deliveryAddress
        ? `DELIVERY ADDRESS: ${bill.deliveryAddress}${bill.deliveryLandmark ? ` (Landmark: ${bill.deliveryLandmark})` : ''}`
        : '',
      '--------------------------------------------------',
      ...(bill.items || []).map(
        (it) =>
          `${it.name}${
            Array.isArray(it.scannedSerials) && it.scannedSerials.length > 0
              ? ` [S/N: ${it.scannedSerials.join(', ')}]`
              : ''
          } | ${it.qty} ${it.unit} x ${it.rate} | Disc ${it.discountPct}% | GST ${it.effGstPct ?? it.gstPct}% = Rs.${it.totalAmount.toFixed(2)}`
      ),
      '--------------------------------------------------',
      `Taxable Subtotal: Rs.${bill.subtotal.toFixed(2)}`,
      bill.taxMode === 'INTER'
        ? `IGST: Rs.${bill.igstAmount.toFixed(2)}`
        : `CGST: Rs.${bill.cgstAmount.toFixed(2)} | SGST: Rs.${bill.sgstAmount.toFixed(2)}`,
      `Grand Total: Rs.${bill.totalAmount.toFixed(2)}`,
      `Paid: Rs.${Number(bill.paidAmount || 0).toFixed(2)}`,
      `Balance Due: Rs.${Math.max(0, bill.totalAmount - Number(bill.paidAmount || 0)).toFixed(2)}`,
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
            Create GST or retail invoices, apply discounts, deduct stock automatically, and record customer payments.
          </p>
        </div>
      </div>

      <div className="sb-page-body sb-pos-body">
      {toast.msg && (
        <div className={`sb-toast${toast.type ? ` is-${toast.type}` : ''}`}>
          <span>{toast.msg}</span>
        </div>
      )}

      {sourceQuotationId && (
        <div className="sb-toast is-success">
          <span>Converting Quotation <strong>{sourceQuotationId}</strong> — review cart and generate invoice.</span>
          <button
            type="button"
            className="sb-btn sb-btn-sm"
            onClick={() => setSourceQuotationId('')}
          >
            Unlink
          </button>
        </div>
      )}

      <form className="sb-pos-grid" onSubmit={handleGenerateBill}>
        {/* Left column: Product selector + Cart */}
        <div className="sb-pos-left">
          <div className="sb-card sb-pos-products-card">
            <div className="sb-card-head">
              <h2 className="sb-card-title">Select Products from Stock</h2>
              <div className="sb-filters">
                <select
                  className="sb-select sb-select-inline"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat === 'ALL' ? 'All Categories' : cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="sb-pos-search-row">
              <div className="sb-search-wrap">
                <Search size={15} className="sb-search-icon" />
                <input
                  type="text"
                  className="sb-search-input sb-search-input-clearable"
                  placeholder="Search by product name, SKU, HSN, or barcode..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                {search && (
                  <button
                    type="button"
                    className="sb-search-clear"
                    onClick={() => setSearch('')}
                    aria-label="Clear product search"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>

              <div className="sb-serial-scan-group">
                <div className="sb-search-wrap sb-serial-search-wrap">
                  <ScanBarcode size={15} className="sb-search-icon" />
                  <input
                    ref={serialInputRef}
                    type="text"
                    className={`sb-search-input sb-search-input-clearable${
                      isScanningSerial ? ' is-scanning' : ''
                    }`}
                    placeholder={
                      isScanningSerial
                        ? 'Scan serial number to auto-add...'
                        : 'Scan / Enter Serial No...'
                    }
                    value={serialSearch}
                    onChange={handleSerialInputChange}
                    onKeyDown={handleSerialSearchKeyDown}
                    onPaste={handleSerialPaste}
                    onBlur={() => {
                      clearScanTimer();
                      setIsScanningSerial(false);
                    }}
                    aria-label="Scan product serial number"
                  />
                  {serialSearch && (
                    <button
                      type="button"
                      className="sb-search-clear"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        clearScanTimer();
                        setSerialSearch('');
                      }}
                      aria-label="Clear serial number"
                    >
                      <X size={13} />
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  className={`sb-serial-scan-btn${isScanningSerial ? ' is-active' : ''}`}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={handleToggleSerialScan}
                  title={
                    isScanningSerial
                      ? 'Stop serial number scanning'
                      : 'Click to scan serial numbers and add products automatically'
                  }
                >
                  <ScanBarcode size={14} />
                  <span>{isScanningSerial ? 'Stop' : 'Scan'}</span>
                </button>
                <button
                  type="button"
                  className="sb-serial-cam-btn"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    clearScanTimer();
                    setIsScanningSerial(false);
                    setShowCameraScanner(true);
                  }}
                  title="Scan serial number with camera"
                  aria-label="Scan serial number with camera"
                >
                  <Camera size={14} />
                </button>
              </div>
            </div>

            {(isScanningSerial || scanFeedback.msg) && (
              <div
                className={`sb-serial-scan-status${
                  scanFeedback.type === 'error'
                    ? ' is-error'
                    : scanFeedback.type === 'success'
                    ? ' is-success'
                    : ' is-active'
                }`}
              >
                <ScanBarcode size={13} />
                <span>
                  {scanFeedback.msg ||
                    'Serial scanning active — scan each serial number to add products automatically.'}
                </span>
                {!isScanningSerial && scanFeedback.msg && (
                  <button
                    type="button"
                    className="sb-serial-status-dismiss"
                    onClick={() => setScanFeedback({ type: '', msg: '' })}
                    aria-label="Dismiss scan status"
                  >
                    <X size={12} />
                  </button>
                )}
              </div>
            )}

            {filteredProducts.length === 0 ? (
              <div className="sb-empty">
                {serialSearch.trim()
                  ? `No product found matching serial no "${serialSearch.trim()}".`
                  : 'No matching products found.'}
              </div>
            ) : (
              <div className="sb-product-grid">
                {filteredProducts.map((p) => {
                  const out = Number(p.qty) <= 0;
                  const low = !out && Number(p.qty) <= Number(p.lowStockThreshold || 0);
                  const snQuery = serialSearch.trim().toLowerCase();
                  const serialMatched =
                    snQuery !== '' && matchesSerialQuery(p, snQuery);
                  return (
                    <button
                      type="button"
                      key={p.id}
                      className={`sb-prod-tile${serialMatched ? ' is-serial-match' : ''}`}
                      onClick={() => addToCart(p)}
                      disabled={out}
                    >
                      <div className="sb-prod-thumb-wrap">
                        {p.image ? (
                          <img
                            src={p.image}
                            alt={p.name}
                            className="sb-prod-thumb"
                            loading="lazy"
                          />
                        ) : (
                          <Package size={20} className="sb-prod-thumb-fallback" />
                        )}
                      </div>
                      <div className="sb-prod-tile-body">
                        <div className="sb-prod-tile-name">{p.name}</div>
                        <div className="sb-prod-tile-meta">
                          {p.id} • HSN {p.hsnCode || '—'} • GST {p.gstPct ?? 0}%
                        </div>
                        <div className="sb-prod-tile-serial">
                          S/N: {getMatchedSerialLabel(p, snQuery)}
                        </div>
                        <div className="sb-prod-tile-foot">
                          <span className="sb-prod-price">{formatINR(p.sellPrice)}</span>
                          <span className={`sb-stock-tag${out ? ' is-out' : low ? ' is-low' : ''}`}>
                            {out ? 'Out' : `${p.qty} ${p.unit}`}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="sb-card sb-card-flush sb-pos-cart-card">
            <div className="sb-toolbar">
              <h2 className="sb-card-title">
                <ShoppingCart size={16} />
                <span>Billing Cart ({cart.length} {cart.length === 1 ? 'item' : 'items'})</span>
              </h2>
              {cart.length > 0 && (
                <button
                  type="button"
                  className="sb-btn sb-btn-sm sb-btn-danger"
                  onClick={() => setCart([])}
                >
                  Clear Cart
                </button>
              )}
            </div>

            {cart.length === 0 ? (
              <div className="sb-empty">
                Click any product card above to add it to the bill.
              </div>
            ) : (
              <div className="sb-table-wrap">
                <table className="sb-table">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th style={{ width: '112px' }}>Qty</th>
                      <th style={{ width: '105px' }}>Rate (₹)</th>
                      <th style={{ width: '78px' }}>Disc %</th>
                      <th style={{ width: '72px' }}>GST %</th>
                      <th className="is-num">Total</th>
                      <th style={{ width: '40px' }} />
                    </tr>
                  </thead>
                  <tbody>
                    {summary.computedItems.map((it) => (
                      <tr key={it.productId}>
                        <td>
                          <div className="sb-cell-strong">{it.name}</div>
                          <div className="sb-cell-sub">
                            {it.productId} • HSN {it.hsnCode || '—'} • Max {it.maxStock} {it.unit}
                          </div>
                          {Array.isArray(it.scannedSerials) && it.scannedSerials.length > 0 && (
                            <div className="sb-cart-serials">
                              {it.scannedSerials.map((sn) => (
                                <span key={sn} className="sb-cart-serial-chip">
                                  <span>S/N: {sn}</span>
                                  <button
                                    type="button"
                                    className="sb-cart-serial-remove"
                                    onClick={() => removeScannedSerialFromCart(it.productId, sn)}
                                    title={`Remove serial ${sn}`}
                                    aria-label={`Remove serial ${sn}`}
                                  >
                                    <X size={10} />
                                  </button>
                                </span>
                              ))}
                            </div>
                          )}
                        </td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <button
                              type="button"
                              className="sb-icon-btn"
                              onClick={() => updateCartItem(it.productId, 'qty', it.qty - 1)}
                              aria-label="Decrease quantity"
                            >
                              <Minus size={12} />
                            </button>
                            <input
                              type="number"
                              min="1"
                              max={it.maxStock}
                              className="sb-input sb-input-sm"
                              style={{ width: '48px', textAlign: 'center' }}
                              value={it.qty}
                              onChange={(e) => updateCartItem(it.productId, 'qty', e.target.value)}
                            />
                            <button
                              type="button"
                              className="sb-icon-btn"
                              onClick={() => updateCartItem(it.productId, 'qty', it.qty + 1)}
                              aria-label="Increase quantity"
                            >
                              <Plus size={12} />
                            </button>
                          </div>
                        </td>
                        <td>
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            className="sb-input sb-input-sm"
                            value={it.rate}
                            onChange={(e) => updateCartItem(it.productId, 'rate', e.target.value)}
                          />
                        </td>
                        <td>
                          <input
                            type="number"
                            min="0"
                            max="100"
                            step="0.5"
                            className="sb-input sb-input-sm"
                            value={it.discountPct}
                            onChange={(e) =>
                              updateCartItem(it.productId, 'discountPct', e.target.value)
                            }
                          />
                        </td>
                        <td>
                          {billType === 'GST' ? (
                            <select
                              className="sb-select sb-input-sm"
                              value={it.gstPct}
                              onChange={(e) => updateCartItem(it.productId, 'gstPct', e.target.value)}
                            >
                              <option value="0">0%</option>
                              <option value="5">5%</option>
                              <option value="12">12%</option>
                              <option value="18">18%</option>
                              <option value="28">28%</option>
                            </select>
                          ) : (
                            <span className="sb-badge sb-badge-slate">0%</span>
                          )}
                        </td>
                        <td className="is-num sb-cell-strong">{formatINR(it.totalAmount)}</td>
                        <td>
                          <button
                            type="button"
                            className="sb-icon-btn is-danger"
                            onClick={() => removeFromCart(it.productId)}
                            title="Remove item"
                          >
                            <Trash2 size={13} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Right column: Customer, Tax & Payment Summary */}
        <div className="sb-pos-right">
          <div className="sb-card">
            <h2 className="sb-card-title">Invoice &amp; Customer</h2>

            <div className="sb-form-grid">
              <div>
                <label className="sb-label">Bill Type</label>
                <div className="sb-seg">
                  <button
                    type="button"
                    className={`sb-seg-btn${billType === 'GST' ? ' is-active' : ''}`}
                    onClick={() => setBillType('GST')}
                  >
                    GST Invoice
                  </button>
                  <button
                    type="button"
                    className={`sb-seg-btn${billType === 'Retail' ? ' is-active' : ''}`}
                    onClick={() => setBillType('Retail')}
                  >
                    Retail
                  </button>
                </div>
              </div>

              <div>
                <label className="sb-label">Tax Supply</label>
                <div className="sb-seg">
                  <button
                    type="button"
                    className={`sb-seg-btn${taxMode === 'INTRA' ? ' is-active' : ''}`}
                    onClick={() => setTaxMode('INTRA')}
                    disabled={billType !== 'GST'}
                  >
                    CGST+SGST
                  </button>
                  <button
                    type="button"
                    className={`sb-seg-btn${taxMode === 'INTER' ? ' is-active' : ''}`}
                    onClick={() => setTaxMode('INTER')}
                    disabled={billType !== 'GST'}
                  >
                    IGST
                  </button>
                </div>
              </div>
            </div>

            <div>
              <label className="sb-label">Select Customer (CRM)</label>
              <select
                className="sb-select"
                value={customerId}
                onChange={(e) => handleSelectCustomer(e.target.value)}
              >
                <option value="">Walk-in Customer</option>
                {scopedCustomers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} {c.phone ? `• ${c.phone}` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="sb-form-grid">
              <div>
                <label className="sb-label">Customer Name</label>
                <input
                  type="text"
                  className="sb-input"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Walk-in Customer"
                />
              </div>
              <div>
                <label className="sb-label">Phone</label>
                <input
                  type="text"
                  className="sb-input"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+91 ..."
                />
              </div>
            </div>

            {billType === 'GST' && (
              <div>
                <label className="sb-label">Customer GSTIN (Optional)</label>
                <input
                  type="text"
                  className="sb-input"
                  value={customerGstin}
                  onChange={(e) => setCustomerGstin(e.target.value.toUpperCase())}
                  placeholder="32AABCK4412K1Z5"
                />
              </div>
            )}

            <div className="sb-form-grid">
              <div>
                <label className="sb-label">Payment Mode</label>
                <select
                  className="sb-select"
                  value={paymentMethod}
                  onChange={(e) => handlePaymentMethodChange(e.target.value)}
                >
                  {(deliveryRequired ? DELIVERY_PAYMENT_MODES : PAYMENT_MODES).map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="sb-label">Amount Paid (₹)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  max={summary.totalAmount || undefined}
                  className="sb-input"
                  placeholder={summary.totalAmount.toFixed(2)}
                  value={paidInput}
                  onChange={(e) => setPaidInput(e.target.value)}
                />
              </div>
            </div>

            {/* Compact Delivery Checkbox Option */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '13px',
                  fontWeight: 600,
                  color: deliveryRequired ? '#1d4ed8' : '#334155',
                  cursor: 'pointer',
                  userSelect: 'none',
                  width: 'fit-content',
                }}
              >
                <input
                  type="checkbox"
                  checked={deliveryRequired}
                  onChange={(e) => handleDeliveryCheckboxChange(e.target.checked)}
                  style={{ width: '15px', height: '15px', accentColor: '#1d4ed8', cursor: 'pointer' }}
                />
                <Truck size={14} />
                <span>Delivery</span>
              </label>

              {deliveryRequired && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    gap: '8px',
                    padding: '8px 10px',
                    borderRadius: '8px',
                    background: '#eff6ff',
                    border: '1px solid #bfdbfe',
                    fontSize: '11.5px',
                    color: '#1e3a8a',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '6px', minWidth: 0 }}>
                    <MapPin size={13} style={{ flexShrink: 0, marginTop: '2px' }} />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 600, wordBreak: 'break-word' }}>
                        {deliveryAddress || 'Address not set'}
                      </div>
                      {(deliveryPhone || customerPhone) && (
                        <div style={{ color: '#475569', marginTop: '1px' }}>
                          Phone: {deliveryPhone || customerPhone}
                        </div>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={openWalkInDeliveryPopup}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '3px',
                      border: 'none',
                      background: 'transparent',
                      color: '#1d4ed8',
                      fontSize: '11.5px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      flexShrink: 0,
                      padding: '2px 4px',
                    }}
                  >
                    <Pencil size={11} />
                    <span>Edit</span>
                  </button>
                </div>
              )}
            </div>

            <div className="sb-summary-box">
              <div className="sb-sum-row">
                <span>Gross Amount</span>
                <strong>{formatINR(summary.grossAmount)}</strong>
              </div>
              <div className="sb-sum-row">
                <span>Discount</span>
                <strong>- {formatINR(summary.discountAmount)}</strong>
              </div>
              <div className="sb-sum-row">
                <span>Taxable Subtotal</span>
                <strong>{formatINR(summary.subtotal)}</strong>
              </div>
              {billType === 'GST' && taxMode === 'INTRA' && (
                <>
                  <div className="sb-sum-row">
                    <span>CGST</span>
                    <strong>{formatINR(summary.cgstAmount)}</strong>
                  </div>
                  <div className="sb-sum-row">
                    <span>SGST</span>
                    <strong>{formatINR(summary.sgstAmount)}</strong>
                  </div>
                </>
              )}
              {billType === 'GST' && taxMode === 'INTER' && (
                <div className="sb-sum-row">
                  <span>IGST</span>
                  <strong>{formatINR(summary.igstAmount)}</strong>
                </div>
              )}
              <div className="sb-sum-row sb-sum-total">
                <span>Grand Total</span>
                <strong>{formatINR(summary.totalAmount)}</strong>
              </div>
              <div className="sb-sum-row">
                <span>Amount Paid</span>
                <strong>{formatINR(effectivePaid)}</strong>
              </div>
              {balanceDue > 0 && (
                <div className="sb-sum-row sb-sum-due">
                  <span>Balance Due</span>
                  <span>{formatINR(balanceDue)}</span>
                </div>
              )}
            </div>

            <button
              type="submit"
              className="sb-btn sb-btn-primary"
              style={{ width: '100%', justifyContent: 'center', height: '42px' }}
              disabled={cart.length === 0}
            >
              <CheckCircle2 size={16} />
              <span>Generate Bill • {formatINR(summary.totalAmount)}</span>
            </button>
          </div>
        </div>
      </form>
      </div>

      {/* Walk-in / Delivery Address Popup Modal */}
      {showWalkInDeliveryModal && (
        <div className="sb-backdrop" onClick={handleCancelWalkInDelivery}>
          <form
            className="sb-modal sb-modal-sm"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSaveWalkInDelivery}
          >
            <div className="sb-modal-head">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Truck size={17} color="#1d4ed8" />
                <h3 className="sb-modal-title">Delivery Address Details</h3>
              </div>
              <button
                type="button"
                className="sb-icon-btn"
                onClick={handleCancelWalkInDelivery}
                aria-label="Close delivery address modal"
              >
                <X size={16} />
              </button>
            </div>

            <div className="sb-modal-body">
              <div className="sb-form-grid">
                <div>
                  <label className="sb-label">House No / Building *</label>
                  <input
                    type="text"
                    className="sb-input"
                    placeholder="e.g. 12B, Rose Villa"
                    value={walkInForm.houseNo}
                    onChange={(e) =>
                      setWalkInForm((p) => ({ ...p, houseNo: e.target.value }))
                    }
                    required
                  />
                </div>
                <div>
                  <label className="sb-label">Area / Street *</label>
                  <input
                    type="text"
                    className="sb-input"
                    placeholder="e.g. MG Road, Edappally"
                    value={walkInForm.area}
                    onChange={(e) =>
                      setWalkInForm((p) => ({ ...p, area: e.target.value }))
                    }
                    required
                  />
                </div>
              </div>

              <div className="sb-form-grid">
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <label className="sb-label">Pincode *</label>
                    {pincodeStatus && (
                      <span
                        style={{
                          fontSize: '10.5px',
                          fontWeight: 600,
                          color: pincodeStatus === 'Auto-filled' ? '#15803d' : '#64748b',
                          marginBottom: '4px',
                        }}
                      >
                        {pincodeStatus}
                      </span>
                    )}
                  </div>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    className="sb-input"
                    placeholder="e.g. 682016"
                    value={walkInForm.pincode}
                    onChange={(e) => handleWalkInPincodeChange(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="sb-label">Phone Number *</label>
                  <input
                    type="text"
                    className="sb-input"
                    placeholder="+91 98470 00000"
                    value={walkInForm.phone}
                    onChange={(e) =>
                      setWalkInForm((p) => ({ ...p, phone: e.target.value }))
                    }
                    required
                  />
                </div>
              </div>

              <div>
                <label className="sb-label">City / District / State (Auto-fetched from Pincode)</label>
                <input
                  type="text"
                  className="sb-input"
                  placeholder="Enter 6-digit pincode to auto-fill or type manually"
                  value={walkInForm.remainingAddress}
                  onChange={(e) =>
                    setWalkInForm((p) => ({ ...p, remainingAddress: e.target.value }))
                  }
                />
              </div>
            </div>

            <div className="sb-modal-foot">
              <button
                type="button"
                className="sb-btn"
                onClick={handleCancelWalkInDelivery}
              >
                Cancel
              </button>
              <button type="submit" className="sb-btn sb-btn-primary">
                Save Delivery Details
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Generated Bill Confirmation Modal */}
      {generatedBill && (
        <div className="sb-backdrop" onClick={() => setGeneratedBill(null)}>
          <div className="sb-modal" onClick={(e) => e.stopPropagation()}>
            <div className="sb-modal-head">
              <h3 className="sb-modal-title">
                Invoice Generated — {generatedBill.id}
              </h3>
              <button
                type="button"
                className="sb-icon-btn"
                onClick={() => setGeneratedBill(null)}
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
                  <div>{getBranchName(generatedBill.branchId)}</div>
                  <div>GSTIN: {companySettings.gstNumber}</div>
                </div>
                <div>
                  <h4>Billed To</h4>
                  <div><strong>{generatedBill.customerName}</strong></div>
                  {generatedBill.customerPhone && <div>{generatedBill.customerPhone}</div>}
                  {generatedBill.customerGstin && <div>GSTIN: {generatedBill.customerGstin}</div>}
                  <div>Date: {generatedBill.date} • {generatedBill.paymentMethod}</div>
                </div>
              </div>

              {generatedBill.deliveryRequired && (
                <div
                  style={{
                    background: '#eff6ff',
                    border: '1px solid #bfdbfe',
                    borderRadius: '8px',
                    padding: '10px 12px',
                    fontSize: '12.5px',
                    color: '#1e3a8a',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '3px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700 }}>
                    <Truck size={14} />
                    <span>Delivery Requested — Sent to Delivery Inbox</span>
                  </div>
                  <div style={{ color: '#1e293b' }}>
                    {generatedBill.deliveryAddress}
                    {generatedBill.deliveryPhone
                      ? ` • Phone: ${generatedBill.deliveryPhone}`
                      : ''}
                  </div>
                </div>
              )}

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
                    {(generatedBill.items || []).map((it) => (
                      <tr key={it.productId}>
                        <td>
                          <div className="sb-cell-strong">{it.name}</div>
                          <div className="sb-cell-sub">
                            HSN: {it.hsnCode || '—'}
                            {Array.isArray(it.scannedSerials) && it.scannedSerials.length > 0
                              ? ` • S/N: ${it.scannedSerials.join(', ')}`
                              : ''}
                          </div>
                        </td>
                        <td>{it.qty} {it.unit}</td>
                        <td className="is-num">{formatINR(it.rate)}</td>
                        <td className="is-num">{it.discountPct}%</td>
                        <td className="is-num">{it.effGstPct ?? it.gstPct}%</td>
                        <td className="is-num sb-cell-strong">{formatINR(it.totalAmount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="sb-summary-box">
                <div className="sb-sum-row">
                  <span>Taxable Subtotal</span>
                  <strong>{formatINR(generatedBill.subtotal)}</strong>
                </div>
                <div className="sb-sum-row">
                  <span>Total GST</span>
                  <strong>{formatINR(generatedBill.gstAmount)}</strong>
                </div>
                <div className="sb-sum-row sb-sum-total">
                  <span>Grand Total</span>
                  <strong>{formatINR(generatedBill.totalAmount)}</strong>
                </div>
                <div className="sb-sum-row">
                  <span>Paid / Status</span>
                  <strong>
                    {formatINR(generatedBill.paidAmount)} • {generatedBill.status}
                  </strong>
                </div>
              </div>
            </div>
            <div className="sb-modal-foot">
              <button
                type="button"
                className="sb-btn"
                onClick={() => handleDownloadBill(generatedBill)}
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
                  setGeneratedBill(null);
                  navigate('/sales/invoices');
                }}
              >
                View All Invoices
              </button>
            </div>
          </div>
        </div>
      )}
      <QrScannerModal
        isOpen={showCameraScanner}
        onClose={() => setShowCameraScanner(false)}
        onScan={handleCameraSerialScan}
        title="Scan Product Serial Number"
        subtitle="Point your camera at the product barcode or QR serial number to add it to the bill"
        hint="Hold the barcode or QR code inside the frame to add the product automatically."
        successTitle="Serial Number Scanned"
      />
    </div>
  );
}
