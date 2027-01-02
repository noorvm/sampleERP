import { createContext, useContext, useEffect, useState } from 'react';
import {
  DEFAULT_STORE,
  DEFAULT_STORE_ID,
  normalizeBranchRecord,
} from '../data/branchData';
import {
  COMPANY_SETTINGS,
  INITIAL_ATTENDANCE,
  INITIAL_BRANCHES,
  INITIAL_CUSTOMERS,
  INITIAL_EMPLOYEES,
  INITIAL_EXPENSES,
  INITIAL_LEAVES,
  INITIAL_LEDGER_ENTRIES,
  INITIAL_LOGIN_LOGS,
  INITIAL_PRODUCTS,
  INITIAL_PURCHASES,
  INITIAL_QUOTATIONS,
  INITIAL_SALES_BILLS,
  INITIAL_SALES_RETURNS,
  INITIAL_SUPPLIERS,
} from '../data/erpData';
import {
  INITIAL_USER_ACCOUNTS,
  INITIAL_USER_DOCUMENTS,
} from '../data/userVaultData';
import { normalizePermissions } from '../data/permissionsData';

const STORE_STORAGE_KEY = 'skyebyte_erp_store';
const COMPANY_STORAGE_KEY = 'skyebyte_erp_company_settings';
const NOTEPAD_STORAGE_KEY = 'skyebyte_erp_personal_notes';
const DELIVERIES_STORAGE_KEY = 'skyebyte_erp_deliveries';
const TECHNICIANS_STORAGE_KEY = 'skyebyte_erp_technicians_v2';
const LEGACY_TECHNICIANS_STORAGE_KEY = 'skyebyte_erp_technicians';
const TECHNICIANS_DEMO_SEEDED_KEY = 'skyebyte_erp_technicians_demo_seeded_v1';

const INITIAL_STOCK_INBOX_REQUESTS = [
  {
    reqId: 'REQ-1041',
    branch: 'Main Store',
    submittedBy: 'Rahul Menon',
    role: 'Accountant',
    timestamp: '2026-12-11 03:45 PM',
    productName: 'Samsung Galaxy A55 5G',
    brand: 'Samsung',
    itemType: 'Mobile Phones',
    category: 'Electronics & Appliances',
    addingQty: 25,
    unit: 'Pcs',
    modelSerial: 'SM-A556E',
    batchNo: 'BAT-2612M',
    hsn: '85171300',
    gstPct: 18,
    cgstPct: 9,
    sgstPct: 9,
    mrp: 39999,
    purchased: 31500,
    marginPct: 4.92,
    marginAmt: 1550,
    sellExcl: 33050,
    discPct: 2,
    finalIncl: 38219,
  },
  {
    reqId: 'REQ-1042',
    branch: 'Main Store',
    submittedBy: 'Anjali Nair',
    role: 'Accountant',
    timestamp: '2026-12-11 04:10 PM',
    productName: 'LG 43" 4K Smart UHD TV',
    brand: 'LG',
    itemType: 'LED TV',
    category: 'Electronics & Appliances',
    addingQty: 8,
    unit: 'Pcs',
    modelSerial: '43UR7500',
    batchNo: 'BAT-2612L',
    hsn: '85287219',
    gstPct: 18,
    cgstPct: 9,
    sgstPct: 9,
    mrp: 34990,
    purchased: 26000,
    marginPct: 7.56,
    marginAmt: 1966,
    sellExcl: 27966,
    discPct: 0,
    finalIncl: 33000,
  },
  {
    reqId: 'REQ-1043',
    branch: 'Main Store',
    submittedBy: 'Fathima Beevi',
    role: 'Accountant',
    timestamp: '2026-12-12 10:15 AM',
    productName: 'Dell Inspiron 15 3530 Laptop',
    brand: 'Dell',
    itemType: 'Laptops',
    category: 'Electronics & Appliances',
    addingQty: 12,
    unit: 'Pcs',
    modelSerial: 'INSP-3530-I5',
    batchNo: 'BAT-2612D',
    hsn: '84713010',
    gstPct: 18,
    cgstPct: 9,
    sgstPct: 9,
    mrp: 58990,
    purchased: 46500,
    marginPct: 7.53,
    marginAmt: 3500,
    sellExcl: 50000,
    discPct: 0,
    finalIncl: 59000,
  },
  {
    reqId: 'REQ-1044',
    branch: 'Main Store',
    submittedBy: 'Deepak Menon',
    role: 'Accountant',
    timestamp: '2026-12-12 11:30 AM',
    productName: 'Bosch 7kg Front Load Washing Machine',
    brand: 'Bosch',
    itemType: 'Washing Machines',
    category: 'Electronics & Appliances',
    addingQty: 6,
    unit: 'Pcs',
    modelSerial: 'WAJ2426WIN',
    batchNo: 'BAT-2612B',
    hsn: '84501100',
    gstPct: 18,
    cgstPct: 9,
    sgstPct: 9,
    mrp: 34490,
    purchased: 25800,
    marginPct: 8.53,
    marginAmt: 2200,
    sellExcl: 28000,
    discPct: 0,
    finalIncl: 33040,
  },
];

const INITIAL_TECHNICIANS = [
  {
    id: 'TECH-01',
    name: 'Suhail P. K.',
    company: 'Nikshan Electronics',
    phone: '+91 98472 60114',
    address: '2nd Floor, Nikshan Service Plaza, Bank Road, Kannur - 670001',
    services: '4K Smart LED Panels, Digital Stabilizers, Wall Mounting',
  },
  {
    id: 'TECH-02',
    name: 'Vineeth Kumar',
    company: 'Nikshan Electronics',
    phone: '+91 94468 33190',
    address: 'Near Bus Terminal, Thalassery Service Hub, Kannur Dist. - 670101',
    services: 'Display Board Replacement, Onsite Warranty, Power Supply Repair',
  },
  {
    id: 'TECH-03',
    name: 'Midhun George',
    company: 'Honeywell',
    phone: '+91 97440 88219',
    address: 'Suite 4B, Cyber Arcade, South Bazar, Kannur - 670002',
    services: 'Barcode Scanner Setup, RF Cradles, Firmware Updates',
  },
  {
    id: 'TECH-04',
    name: 'Harisankar T.',
    company: 'UTL Solar',
    phone: '+91 98954 71205',
    address: 'NH-66 Bypass, Chovva Industrial Estate, Kannur - 670006',
    services: 'Solar Inverter Servicing, MPPT Setup, Battery Bank Check',
  },
  {
    id: 'TECH-05',
    name: 'Jaseer Ali',
    company: 'UTL Solar',
    phone: '+91 96051 44908',
    address: 'Main Road, Taliparamba Service Point, Kannur - 670141',
    services: 'Solar Panel Installation, Grid Tie-in, Wiring Inspection',
  },
  {
    id: 'TECH-06',
    name: 'Praveen Raj',
    company: 'Epson India',
    phone: '+91 99473 12870',
    address: 'Ground Floor, Metro Tower, Caltex Junction, Kannur - 670002',
    services: 'Thermal Printer Repair, Auto-Cutter Servicing, Print Head Cleaning',
  },
  {
    id: 'TECH-07',
    name: 'Arun Das',
    company: 'SkyeByte Systems',
    phone: '+91 98470 55231',
    address: '2nd Floor, SkyeByte Arcade, Fort Road, Kannur - 670001',
    services: 'POS Terminal Setup, Cash Drawer Repair, Software Configuration',
  },
];

function sanitizeTechniciansList(list) {
  if (!Array.isArray(list)) return [];
  return list.filter(
    (t) =>
      t &&
      typeof t.id === 'string' &&
      typeof t.name === 'string' &&
      typeof t.company === 'string'
  );
}

function loadTechnicians() {
  try {
    const raw = localStorage.getItem(TECHNICIANS_STORAGE_KEY);
    const legacyRaw = localStorage.getItem(LEGACY_TECHNICIANS_STORAGE_KEY);
    const current = raw !== null
      ? sanitizeTechniciansList(JSON.parse(raw))
      : legacyRaw
        ? sanitizeTechniciansList(JSON.parse(legacyRaw))
        : [];

    const demoById = new Map(INITIAL_TECHNICIANS.map((t) => [t.id, t]));
    const backfilledCurrent = current.map((t) => {
      const demo = demoById.get(t.id);
      if (demo && !String(t.address || '').trim() && demo.address) {
        return { ...t, address: demo.address };
      }
      return t;
    });

    const alreadySeeded =
      localStorage.getItem(TECHNICIANS_DEMO_SEEDED_KEY) === 'true';

    if (alreadySeeded) {
      return raw !== null ? backfilledCurrent : INITIAL_TECHNICIANS;
    }

    const existingIds = new Set(backfilledCurrent.map((t) => t.id));
    const missingDemo = INITIAL_TECHNICIANS.filter((t) => !existingIds.has(t.id));
    return [...backfilledCurrent, ...missingDemo];
  } catch {
    return INITIAL_TECHNICIANS;
  }
}

const INITIAL_DELIVERIES = [];
const LEGACY_DEMO_DELIVERY_IDS = new Set([
  'DEL-2026-101',
  'DEL-2026-102',
  'DEL-2026-103',
]);

function loadDeliveries() {
  try {
    const raw = localStorage.getItem(DELIVERIES_STORAGE_KEY);
    if (raw === null) return INITIAL_DELIVERIES;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return INITIAL_DELIVERIES;
    return parsed.filter((d) => d && !LEGACY_DEMO_DELIVERY_IDS.has(d.id));
  } catch {
    return INITIAL_DELIVERIES;
  }
}

const INITIAL_PERSONAL_NOTES = [
  {
    id: 'pnote-1',
    heading: 'Verify Incoming Stock Entries',
    notes:
      "Review pending Samsung Galaxy A55 5G (+25 PCS) entry in the Product Stock Inbox before evening billing.\nConfirm batch details and barcode print labels.",
    dueDate: '2026-12-22',
    updatedAt: '2026-12-14 10:30 AM',
  },
  {
    id: 'pnote-2',
    heading: 'Monthly GSTR-1 Filing Check',
    notes:
      'Cross-check B2B customer GSTINs on recent invoices before exporting the GSTR-1 summary.\nVerify HSN summary totals match the Sales Register.',
    dueDate: '2026-12-26',
    updatedAt: '2026-12-13 04:15 PM',
  },
  {
    id: 'pnote-3',
    heading: 'Store Bank IFSC Verification',
    notes:
      'Confirm updated settlement bank account details in Store & Company Settings prior to monthly salary release.',
    dueDate: '2026-12-24',
    updatedAt: '2026-12-12 11:20 AM',
  },
  {
    id: 'pnote-4',
    heading: 'Weekend POS Counter Audit',
    notes:
      'Check shift handover cash reconciliation logs for the counter.\nReview low-stock thresholds for fast-moving items.',
    dueDate: '2026-12-29',
    updatedAt: '2026-12-11 06:05 PM',
  },
];

function formatPersonalNoteTimestamp(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  let hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${year}-${month}-${day} ${String(hours).padStart(2, '0')}:${minutes} ${ampm}`;
}

const SEED_DUE_DATES_BY_ID = Object.fromEntries(
  INITIAL_PERSONAL_NOTES.map((note) => [note.id, note.dueDate])
);

const OLD_OVERDUE_SEED_DATES = {
  'pnote-1': '2026-12-21',
  'pnote-2': '2026-12-20',
};

function loadPersonalNotes() {
  try {
    const raw = localStorage.getItem(NOTEPAD_STORAGE_KEY);
    if (raw === null) return INITIAL_PERSONAL_NOTES;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed
        .filter(
          (item) =>
            item &&
            typeof item.id === 'string' &&
            typeof item.heading === 'string' &&
            typeof item.notes === 'string'
        )
        .map((item) => {
          const savedDueDate = typeof item.dueDate === 'string' ? item.dueDate.trim() : '';
          const shouldReplaceSeed =
            !savedDueDate || savedDueDate === OLD_OVERDUE_SEED_DATES[item.id];
          return {
            ...item,
            dueDate: shouldReplaceSeed
              ? SEED_DUE_DATES_BY_ID[item.id] || savedDueDate
              : savedDueDate,
          };
        });
    }
    return INITIAL_PERSONAL_NOTES;
  } catch {
    return INITIAL_PERSONAL_NOTES;
  }
}

function loadStoredBranches() {
  const seed = normalizeBranchRecord({
    ...DEFAULT_STORE,
    ...(INITIAL_BRANCHES?.[0] || {}),
    id: DEFAULT_STORE_ID,
  });
  try {
    const raw = localStorage.getItem(STORE_STORAGE_KEY);
    if (!raw) return [seed];
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return [normalizeBranchRecord({ ...seed, ...parsed, id: DEFAULT_STORE_ID })];
    }
    return [seed];
  } catch {
    return [seed];
  }
}

function loadStoredCompanySettings() {
  const defaults = {
    ...COMPANY_SETTINGS,
    financialYear: '2026-2027',
    currency: 'INR (₹)',
    invoicePrefix: 'INV-2026-',
    printerWidth: '80mm Thermal',
    whatsappEnabled: true,
    emailAlerts: true,
    twoFactorDefault: false,
    offlineSync: true,
    phone: DEFAULT_STORE.phone,
    selectedCategories: ['Electronics & Appliances'],
  };
  try {
    const raw = localStorage.getItem(COMPANY_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? { ...defaults, ...parsed } : defaults;
  } catch {
    return defaults;
  }
}

const ErpContext = createContext(null);

export function formatINR(value) {
  const num = Number(value) || 0;
  return `₹ ${num.toLocaleString('en-IN', {
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function ErpProvider({ children }) {
  const [selectedBranch, setSelectedBranchState] = useState(DEFAULT_STORE_ID);
  const [selectedMonth, setSelectedMonth] = useState('2026-12');

  const [companySettings, setCompanySettings] = useState(loadStoredCompanySettings);

  useEffect(() => {
    try {
      localStorage.setItem(COMPANY_STORAGE_KEY, JSON.stringify(companySettings));
    } catch {
      // Ignore storage quota errors
    }
  }, [companySettings]);

  const [branches, setBranches] = useState(loadStoredBranches);

  useEffect(() => {
    try {
      localStorage.setItem(STORE_STORAGE_KEY, JSON.stringify(branches[0] || DEFAULT_STORE));
    } catch {
      // Ignore storage quota errors
    }
  }, [branches]);

  // Single-branch system: keep scope locked to the main store
  const setSelectedBranch = () => setSelectedBranchState(DEFAULT_STORE_ID);
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [stockInboxRequests, setStockInboxRequests] = useState(
    INITIAL_STOCK_INBOX_REQUESTS
  );
  const [purchases, setPurchases] = useState(INITIAL_PURCHASES);
  const [suppliers, setSuppliers] = useState(INITIAL_SUPPLIERS);
  const [customers, setCustomers] = useState(INITIAL_CUSTOMERS);
  const [salesBills, setSalesBills] = useState(INITIAL_SALES_BILLS);
  const [salesReturns, setSalesReturns] = useState(INITIAL_SALES_RETURNS);
  const [quotations, setQuotations] = useState(INITIAL_QUOTATIONS);
  const [expenses, setExpenses] = useState(INITIAL_EXPENSES);
  const [employees, setEmployees] = useState(INITIAL_EMPLOYEES);
  const [attendance] = useState(INITIAL_ATTENDANCE);
  const [leaves, setLeaves] = useState(INITIAL_LEAVES);
  const [ledgerEntries, setLedgerEntries] = useState(INITIAL_LEDGER_ENTRIES);
  const [loginLogs] = useState(INITIAL_LOGIN_LOGS);
  const [userAccounts, setUserAccounts] = useState(INITIAL_USER_ACCOUNTS);
  const [userDocuments, setUserDocuments] = useState(INITIAL_USER_DOCUMENTS);
  const [personalNotes, setPersonalNotes] = useState(loadPersonalNotes);
  const [deliveries, setDeliveries] = useState(loadDeliveries);
  const [technicians, setTechnicians] = useState(loadTechnicians);

  useEffect(() => {
    try {
      localStorage.setItem(TECHNICIANS_STORAGE_KEY, JSON.stringify(technicians));
      localStorage.setItem(TECHNICIANS_DEMO_SEEDED_KEY, 'true');
    } catch {
      // Ignore storage quota errors
    }
  }, [technicians]);

  useEffect(() => {
    try {
      localStorage.setItem(DELIVERIES_STORAGE_KEY, JSON.stringify(deliveries));
    } catch {
      // Ignore storage quota errors
    }
  }, [deliveries]);

  useEffect(() => {
    try {
      localStorage.setItem(NOTEPAD_STORAGE_KEY, JSON.stringify(personalNotes));
    } catch {
      // Ignore storage quota errors
    }
  }, [personalNotes]);

  const [approvals, setApprovals] = useState([
    { id: 'APR-101', category: 'Discount', branchId: DEFAULT_STORE_ID, refNo: 'INV-2026-2471', party: 'Kochi Digital Systems Pvt Ltd', requestedBy: 'Rahul Krishnan', amount: 1800, detail: '5% corporate volume discount', status: 'Pending' },
    { id: 'APR-102', category: 'Stock Adjustment', branchId: DEFAULT_STORE_ID, refNo: 'ADJ-2026-12', party: 'Honeywell Voyager 1250g', requestedBy: 'Aoinna Sarma', amount: 6800, detail: 'Damaged demo unit write-off (-2 Pcs)', status: 'Pending' },
    { id: 'APR-103', category: 'Payment', branchId: DEFAULT_STORE_ID, refNo: 'PAY-2026-88', party: 'Cochin Digital Wholesalers', requestedBy: 'Meera Nair', amount: 47360, detail: 'Balance settlement via RTGS', status: 'Pending' },
    { id: 'APR-104', category: 'Credit Limit', branchId: DEFAULT_STORE_ID, refNo: 'CR-2026-19', party: 'North Malabar Co-op Society', requestedBy: 'Noor Mohammed', amount: 600000, detail: 'Increase credit limit ₹5L → ₹6L', status: 'Pending' },
    { id: 'APR-105', category: 'Cancellation', branchId: DEFAULT_STORE_ID, refNo: 'INV-2026-2465', party: 'Walk-in Customer', requestedBy: 'Divya Pillai', amount: 4200, detail: 'Duplicate billing entry cancellation', status: 'Approved' },
    { id: 'APR-106', category: 'Invoice', branchId: DEFAULT_STORE_ID, refNo: 'INV-2026-2479', party: 'North Malabar Co-op Society', requestedBy: 'Noor Mohammed', amount: 112000, detail: 'B2G credit invoice approval', status: 'Pending' },
  ]);

  const [userSettings, setUserSettings] = useState(() =>
    INITIAL_EMPLOYEES.map((e, i) => ({
      ...e,
      twoFactor: i % 2 === 0,
      modules: e.role === 'Accountant' ? 'Accounts, Purchase, GST' : e.role === 'HR' ? 'HR & Payroll' : 'POS Billing & Stock',
    }))
  );

  // Single-branch mode: all records belong to the store
  const filterByBranch = (list) => (Array.isArray(list) ? list : []);

  const getBranchName = () =>
    branches[0]?.name || companySettings?.companyName || 'Main Store';

  // Sub-branch creation is disabled in single-branch ERP POS mode
  const addBranch = () => branches[0] || DEFAULT_STORE;

  const updateBranch = (_branchId, patch) => {
    setBranches((prev) => {
      const current = prev[0] || DEFAULT_STORE;
      const mergedBank = {
        ...(current.bankDetails || {}),
        ...(patch.bankDetails || {}),
      };
      const mergedUpi = {
        ...(current.upiDetails || {}),
        ...(patch.upiDetails || {}),
      };
      const updated = normalizeBranchRecord({
        ...current,
        ...patch,
        id: DEFAULT_STORE_ID,
        phone: patch.contactNumber ?? patch.phone ?? current.phone,
        contactNumber: patch.contactNumber ?? patch.phone ?? current.contactNumber,
        taxNumber: (patch.taxNumber ?? patch.gstin ?? current.taxNumber ?? '').toUpperCase(),
        gstin: (patch.taxNumber ?? patch.gstin ?? current.gstin ?? '').toUpperCase(),
        bankDetails: mergedBank,
        upiDetails: mergedUpi,
        upiId: mergedUpi.upiId ?? current.upiId,
      });
      return [updated];
    });
  };

  const addPurchase = (entry) => {
    const taxable = Number(entry.qty || 1) * Number(entry.rate || 0);
    const gstPct = Number(entry.gstPct ?? 18);
    const taxAmount = Math.round((taxable * gstPct) / 100);
    const totalAmount = taxable + taxAmount;
    const nextItem = {
      id: `PUR-${9000 + purchases.length + 1}`,
      invoiceNo: entry.invoiceNo || `INV/26/${1200 + purchases.length}`,
      poNumber: entry.poNumber || `PO-2026-${420 + purchases.length}`,
      grnNumber: `GRN-2026-${320 + purchases.length}`,
      branchId: entry.branchId || (selectedBranch === 'ALL' ? DEFAULT_STORE_ID : selectedBranch),
      vendorId: entry.vendorId || 'VND-101',
      vendorName: entry.vendorName || 'Malabar Tech Distributors',
      vendorGstin: entry.vendorGstin || '32AAACM4512D1ZP',
      date: entry.date || '2026-12-15',
      productName: entry.productName,
      hsn: entry.hsn || '84716090',
      qty: Number(entry.qty || 1),
      unit: entry.unit || 'Pcs',
      rate: Number(entry.rate || 0),
      gstPct,
      taxableAmount: taxable,
      taxAmount,
      totalAmount,
      paidAmount: entry.paymentMode === 'Credit' ? 0 : totalAmount,
      paymentMode: entry.paymentMode || 'Bank Transfer',
      status: entry.status || 'Approved',
    };
    setPurchases((prev) => [nextItem, ...prev]);
    return nextItem;
  };

  const updatePurchaseStatus = (id, status) => {
    setPurchases((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)));
  };

  const addProduct = (item) => {
    const nextProduct = {
      id: `PRD-${1000 + products.length + 1}`,
      branchId: item.branchId || (selectedBranch === 'ALL' ? DEFAULT_STORE_ID : selectedBranch),
      warehouse: item.warehouse || 'Main Store Godown',
      name: item.name,
      category: item.category || 'POS Hardware',
      itemType: item.itemType || item.category || 'POS Hardware',
      brand: item.brand || 'Generic',
      modelNo: item.modelNo || 'STD-01',
      serialNo: item.serialNo || `SN-${Date.now().toString().slice(-5)}`,
      serialNumbers: Array.isArray(item.serialNumbers) ? item.serialNumbers : [],
      batchNo: item.batchNo || 'BAT-2612',
      expiryDate: item.expiryDate || 'N/A',
      barcode: item.barcode || `89041258${10000 + products.length}`,
      qrCode: item.qrCode || item.barcode || '',
      unit: item.unit || 'Pcs',
      qty: Number(item.qty || 0),
      lowStockThreshold: Number(item.lowStockThreshold || 5),
      hsnCode: item.hsnCode || '84716090',
      gstPct: Number(item.gstPct ?? 18),
      purchasedPrice: Number(item.purchasedPrice || 0),
      sellPrice: Number(item.sellPrice || 0),
      mrp: Number(item.mrp || item.sellPrice || 0),
      discountPct: Number(item.discountPct || 0),
      warrantyPeriod: item.warrantyPeriod || '',
      vendorName: item.vendorName || 'Malabar Tech Distributors',
      billAttachments: Array.isArray(item.billAttachments) ? item.billAttachments : [],
      image: item.image || '',
    };
    setProducts((prev) => [nextProduct, ...prev]);
    return nextProduct;
  };

  const adjustProductStock = (id, delta, extraSerials = []) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const nextQty = Math.max(0, Number(p.qty) + Number(delta));
        if (!Array.isArray(extraSerials) || extraSerials.length === 0) {
          return { ...p, qty: nextQty };
        }
        const existing = Array.isArray(p.serialNumbers)
          ? [...p.serialNumbers]
          : p.serialNo
          ? [p.serialNo]
          : [];
        const seen = new Set(existing.map((s) => String(s || '').trim().toUpperCase()));
        extraSerials.forEach((sn) => {
          const clean = String(sn || '').trim();
          if (clean && !seen.has(clean.toUpperCase())) {
            existing.push(clean);
            seen.add(clean.toUpperCase());
          }
        });
        return {
          ...p,
          qty: nextQty,
          serialNumbers: existing,
          serialNo: p.serialNo || existing[0] || '',
        };
      })
    );
  };

  const updateStockInboxRequest = (reqId, patch) => {
    setStockInboxRequests((prev) =>
      prev.map((item) => {
        if (item.reqId !== reqId) return item;
        const qty = Number(patch.addingQty) || item.addingQty;
        const sell = Number(patch.sellExcl) || item.sellExcl;
        const mrp = Number(patch.mrp) || item.mrp;
        const marginAmt = sell - item.purchased;
        const marginPct =
          item.purchased > 0
            ? Number(((marginAmt / item.purchased) * 100).toFixed(2))
            : 0;
        const finalIncl = Number((sell * (1 + item.gstPct / 100)).toFixed(2));
        return {
          ...item,
          addingQty: qty,
          sellExcl: sell,
          mrp,
          marginAmt,
          marginPct,
          finalIncl,
        };
      })
    );
  };

  const acceptStockInboxRequest = (reqId) => {
    const req = stockInboxRequests.find((item) => item.reqId === reqId);
    if (!req) return null;

    const addQty = Math.max(0, Number(req.addingQty || 0));
    const targetName = String(req.productName || '').trim().toLowerCase();
    const targetModel = String(req.modelSerial || '').trim().toLowerCase();

    const existing = products.find(
      (p) =>
        String(p.name || '').trim().toLowerCase() === targetName ||
        (targetModel &&
          targetModel !== '—' &&
          String(p.modelNo || '').trim().toLowerCase() === targetModel)
    );

    if (existing) {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === existing.id
            ? {
                ...p,
                qty: Math.max(0, Number(p.qty || 0) + addQty),
                batchNo: req.batchNo || p.batchNo,
                purchasedPrice: Number(req.purchased || p.purchasedPrice),
                sellPrice: Number(req.sellExcl || p.sellPrice),
                mrp: Number(req.mrp || p.mrp),
                discountPct: Number(req.discPct ?? p.discountPct ?? 0),
              }
            : p
        )
      );
    } else {
      addProduct({
        name: req.productName,
        brand: req.brand,
        itemType: req.itemType,
        category: req.category,
        modelNo: req.modelSerial,
        batchNo: req.batchNo,
        hsnCode: req.hsn,
        qty: addQty,
        unit: req.unit || 'Pcs',
        gstPct: req.gstPct,
        mrp: req.mrp,
        purchasedPrice: req.purchased,
        sellPrice: req.sellExcl,
        discountPct: req.discPct,
      });
    }

    setStockInboxRequests((prev) => prev.filter((item) => item.reqId !== reqId));
    return existing ? { mode: 'updated', name: existing.name, qty: addQty } : { mode: 'created', name: req.productName, qty: addQty };
  };

  const addCustomer = (cust) => {
    const opening = Number(cust.openingBalance || 0);
    const nextCust = {
      id: `cust-${customers.length + 1}-${Date.now().toString().slice(-4)}`,
      branchId: cust.branchId || (selectedBranch === 'ALL' ? DEFAULT_STORE_ID : selectedBranch),
      name: cust.name,
      contactPerson: cust.contactPerson || cust.name,
      phone: cust.phone,
      email: cust.email || '',
      city: cust.city || 'Kochi',
      state: cust.state || 'Kerala',
      address: cust.address || '',
      customerType: cust.customerType || 'B2C',
      gstin: (cust.gstin || '').toUpperCase(),
      openingBalance: opening,
      creditLimit: Number(cust.creditLimit ?? 50000),
      outstanding: cust.outstanding != null ? Number(cust.outstanding) : opening,
      lastFollowUp: cust.lastFollowUp || '2026-12-15',
      notes: cust.notes || '',
      salesHistory: Array.isArray(cust.salesHistory) ? cust.salesHistory : [],
    };
    setCustomers((prev) => [nextCust, ...prev]);
    return nextCust;
  };

  const updateCustomer = (customerId, patch) => {
    setCustomers((prev) =>
      prev.map((c) => {
        if (c.id !== customerId) return c;
        return {
          ...c,
          ...patch,
          gstin: (patch.gstin ?? c.gstin ?? '').toUpperCase(),
          openingBalance: Number(patch.openingBalance ?? c.openingBalance ?? 0),
          creditLimit: Number(patch.creditLimit ?? c.creditLimit ?? 0),
          outstanding: Number(patch.outstanding ?? c.outstanding ?? 0),
        };
      })
    );
  };

  const recordCustomerBillPayment = ({
    customerId,
    refId,
    amount,
    paymentMethod,
    transactionId = '',
    paymentDate,
    notes = '',
  }) => {
    const payAmt = Number(Number(amount || 0).toFixed(2));
    if (!customerId || !refId || payAmt <= 0) return null;

    const dateStr = paymentDate || new Date().toISOString().slice(0, 10);
    const trimmedRef = String(transactionId || '').trim();
    const targetCustomer = customers.find((c) => c.id === customerId);
    const matchingSalesBill = salesBills.find((b) => b.id === refId);

    const historyItem = targetCustomer?.salesHistory?.find(
      (item) => item.refId === refId
    );
    const billTotal = Number(
      historyItem?.totalAmount ?? matchingSalesBill?.totalAmount ?? payAmt
    );
    const prevPaid = Number(
      historyItem?.paidAmount ??
        matchingSalesBill?.paidAmount ??
        (String(historyItem?.status ?? matchingSalesBill?.status ?? '').toLowerCase() === 'paid'
          ? billTotal
          : 0)
    );
    const nextPaid = Math.min(billTotal, Number((prevPaid + payAmt).toFixed(2)));
    const nextStatus = nextPaid >= billTotal - 0.01 ? 'Paid' : 'Partial';

    const paymentRecord = {
      date: dateStr,
      amount: payAmt,
      paymentMethod,
      transactionId: trimmedRef,
      notes: String(notes || '').trim(),
    };

    setCustomers((prev) =>
      prev.map((c) => {
        if (c.id !== customerId) return c;
        const currentHistory = Array.isArray(c.salesHistory) ? c.salesHistory : [];
        const hasHistoryEntry = currentHistory.some((item) => item.refId === refId);
        const updatedHistory = hasHistoryEntry
          ? currentHistory.map((item) => {
              if (item.refId !== refId) return item;
              return {
                ...item,
                paidAmount: nextPaid,
                status: nextStatus,
                paymentMethod,
                transactionId: trimmedRef || item.transactionId || '',
                lastPaymentDate: dateStr,
                paymentHistory: [...(item.paymentHistory || []), paymentRecord],
              };
            })
          : currentHistory;

        const nextOutstanding = Math.max(
          0,
          Number(((Number(c.outstanding) || 0) - payAmt).toFixed(2))
        );
        const nextOpeningBalance =
          paymentMethod === 'Opening Balance'
            ? Math.max(0, Number(((Number(c.openingBalance) || 0) - payAmt).toFixed(2)))
            : Number(c.openingBalance || 0);

        return {
          ...c,
          salesHistory: updatedHistory,
          outstanding: nextOutstanding,
          openingBalance: nextOpeningBalance,
          lastFollowUp: dateStr,
        };
      })
    );

    if (matchingSalesBill) {
      setSalesBills((prev) =>
        prev.map((b) => {
          if (b.id !== refId) return b;
          return {
            ...b,
            paidAmount: nextPaid,
            status: nextStatus,
            paymentMethod,
            transactionId: trimmedRef || b.transactionId || '',
            lastPaymentDate: dateStr,
          };
        })
      );
    }

    const narrationParts = [
      `Bill payment for ${refId}`,
      trimmedRef ? `Ref: ${trimmedRef}` : '',
      notes ? String(notes).trim() : '',
    ].filter(Boolean);

    setLedgerEntries((prev) => [
      {
        id: `ACC-${100 + prev.length + 1}`,
        date: dateStr,
        voucherNo: refId,
        type: 'Receipt',
        account: targetCustomer?.name || 'Customer',
        mode: paymentMethod,
        debit: 0,
        credit: payAmt,
        branchId:
          targetCustomer?.branchId ||
          matchingSalesBill?.branchId ||
          (selectedBranch === 'ALL' ? DEFAULT_STORE_ID : selectedBranch),
        narration: narrationParts.join(' • '),
      },
      ...prev,
    ]);

    return { status: nextStatus, paidAmount: nextPaid, amount: payAmt };
  };

  const createSalesBill = (payload) => {
    const today = payload.date || new Date().toISOString().slice(0, 10);
    const month = today.slice(0, 7);
    const branchId =
      payload.branchId || (selectedBranch === 'ALL' ? DEFAULT_STORE_ID : selectedBranch);
    const numericSeq = 2490 + salesBills.length;
    const id = `${companySettings.invoicePrefix || 'INV-2026-'}${numericSeq}`;

    const items = Array.isArray(payload.items) ? payload.items : [];
    const totalAmount = Number(Number(payload.totalAmount || 0).toFixed(2));
    const paidAmount = Math.min(
      totalAmount,
      Math.max(0, Number(Number(payload.paidAmount ?? totalAmount).toFixed(2)))
    );
    const status =
      paidAmount >= totalAmount - 0.01
        ? 'Paid'
        : paidAmount > 0.01
        ? 'Partial'
        : 'Unpaid';

    const newBill = {
      id,
      date: today,
      month,
      branchId,
      billType: payload.billType || 'GST',
      taxMode: payload.taxMode || 'INTRA',
      customerId: payload.customerId || '',
      customerName: String(payload.customerName || 'Walk-in Customer').trim() || 'Walk-in Customer',
      customerPhone: payload.customerPhone || '',
      customerGstin: payload.customerGstin || '',
      paymentMethod: payload.paymentMethod || 'Cash',
      subtotal: Number(Number(payload.subtotal || 0).toFixed(2)),
      cgstAmount: Number(Number(payload.cgstAmount || 0).toFixed(2)),
      sgstAmount: Number(Number(payload.sgstAmount || 0).toFixed(2)),
      igstAmount: Number(Number(payload.igstAmount || 0).toFixed(2)),
      gstAmount: Number(Number(payload.gstAmount || 0).toFixed(2)),
      discountAmount: Number(Number(payload.discountAmount || 0).toFixed(2)),
      totalAmount,
      paidAmount,
      marginGained: Number(Number(payload.marginGained || 0).toFixed(2)),
      deliveryRequired: Boolean(payload.deliveryRequired),
      deliveryAddress: payload.deliveryRequired
        ? String(payload.deliveryAddress || '').trim()
        : '',
      deliveryPhone: payload.deliveryRequired
        ? String(payload.deliveryPhone || payload.customerPhone || '').trim()
        : '',
      deliveryHouseNo: payload.deliveryRequired
        ? String(payload.deliveryHouseNo || '').trim()
        : '',
      deliveryArea: payload.deliveryRequired
        ? String(payload.deliveryArea || '').trim()
        : '',
      deliveryPincode: payload.deliveryRequired
        ? String(payload.deliveryPincode || '').trim()
        : '',
      deliveryLandmark: payload.deliveryRequired
        ? String(payload.deliveryLandmark || '').trim()
        : '',
      deliveryDate: payload.deliveryRequired ? payload.deliveryDate || today : '',
      items,
      notes: payload.notes || '',
      status,
    };

    setSalesBills((prev) => [newBill, ...prev]);

    // Deduct sold stock quantities
    if (items.length > 0) {
      setProducts((prev) =>
        prev.map((prod) => {
          const soldQty = items
            .filter((it) => it.productId === prod.id)
            .reduce((sum, it) => sum + Number(it.qty || 0), 0);
          if (!soldQty) return prod;
          return { ...prod, qty: Math.max(0, Number(prod.qty) - soldQty) };
        })
      );
    }

    // Update CRM customer history & balance if linked to an existing customer
    if (newBill.customerId) {
      const balanceDue = Math.max(0, Number((totalAmount - paidAmount).toFixed(2)));
      const firstItem = items[0] || {};
      const summaryName =
        items.length > 1
          ? `${firstItem.name || 'Item'} (+${items.length - 1} more)`
          : firstItem.name || 'POS Sale';
      const totalQty = items.reduce((s, it) => s + Number(it.qty || 0), 0);
      setCustomers((prev) =>
        prev.map((c) => {
          if (c.id !== newBill.customerId) return c;
          return {
            ...c,
            outstanding: Number(((Number(c.outstanding) || 0) + balanceDue).toFixed(2)),
            lastFollowUp: today,
            salesHistory: [
              {
                date: today,
                refId: id,
                productName: summaryName,
                brandModel: `${items.length} item${items.length === 1 ? '' : 's'}`,
                hsn: firstItem.hsnCode || '—',
                qty: totalQty || 1,
                unit: firstItem.unit || 'Pcs',
                rate: newBill.subtotal,
                gstPct: Number(firstItem.gstPct || 0),
                taxAmount: newBill.gstAmount,
                totalAmount,
                paidAmount,
                paymentMethod: newBill.paymentMethod,
                status,
              },
              ...(c.salesHistory || []),
            ],
          };
        })
      );
    }

    // Record receipt in ledger when payment was collected
    if (paidAmount > 0) {
      setLedgerEntries((prev) => [
        {
          id: `ACC-${100 + prev.length + 1}`,
          date: today,
          voucherNo: id,
          type: 'Receipt',
          account: newBill.customerName,
          mode: newBill.paymentMethod,
          debit: 0,
          credit: paidAmount,
          branchId,
          narration: `Sales bill ${id} (${status})`,
        },
        ...prev,
      ]);
    }

    // If converted from a quotation, mark quotation Converted
    if (payload.quotationId) {
      setQuotations((prev) =>
        prev.map((q) =>
          q.id === payload.quotationId
            ? { ...q, status: 'Converted', convertedInvoiceNo: id }
            : q
        )
      );
    }

    return newBill;
  };

  const recordInvoicePayment = ({ invoiceId, amount, paymentMethod = 'Cash', date, notes = '' }) => {
    const bill = salesBills.find((b) => b.id === invoiceId);
    const payAmt = Number(amount);
    if (!bill || !Number.isFinite(payAmt) || payAmt <= 0) return null;

    if (bill.customerId) {
      return recordCustomerBillPayment({
        customerId: bill.customerId,
        refId: invoiceId,
        amount: payAmt,
        paymentMethod,
        paymentDate: date,
        notes,
      });
    }

    const total = Number(bill.totalAmount || 0);
    const prevPaid = Number(
      bill.paidAmount ?? (String(bill.status).toLowerCase() === 'paid' ? total : 0)
    );
    const nextPaid = Math.min(total, Number((prevPaid + payAmt).toFixed(2)));
    const nextStatus = nextPaid >= total - 0.01 ? 'Paid' : 'Partial';
    const dateStr = date || new Date().toISOString().slice(0, 10);

    setSalesBills((prev) =>
      prev.map((b) =>
        b.id === invoiceId
          ? { ...b, paidAmount: nextPaid, status: nextStatus, paymentMethod, lastPaymentDate: dateStr }
          : b
      )
    );

    setLedgerEntries((prev) => [
      {
        id: `ACC-${100 + prev.length + 1}`,
        date: dateStr,
        voucherNo: invoiceId,
        type: 'Receipt',
        account: bill.customerName || 'Walk-in Customer',
        mode: paymentMethod,
        debit: 0,
        credit: payAmt,
        branchId: bill.branchId || DEFAULT_STORE_ID,
        narration: `Invoice payment for ${invoiceId}${notes ? ` • ${notes}` : ''}`,
      },
      ...prev,
    ]);

    return { status: nextStatus, paidAmount: nextPaid, amount: payAmt };
  };

  const addSalesReturn = (payload) => {
    const today = payload.date || new Date().toISOString().slice(0, 10);
    const id = `CN-2026-${String(101 + salesReturns.length).padStart(4, '0')}`;
    const branchId =
      payload.branchId || (selectedBranch === 'ALL' ? DEFAULT_STORE_ID : selectedBranch);
    const items = Array.isArray(payload.items) ? payload.items : [];

    const newReturn = {
      id,
      date: today,
      branchId,
      invoiceNo: payload.invoiceNo || '',
      customerName: String(payload.customerName || 'Walk-in Customer').trim() || 'Walk-in Customer',
      customerGstin: payload.customerGstin || '',
      reason: payload.reason || 'Defective / Damaged',
      refundMode: payload.refundMode || 'Credit Note',
      restock: Boolean(payload.restock),
      items,
      subtotal: Number(Number(payload.subtotal || 0).toFixed(2)),
      gstAmount: Number(Number(payload.gstAmount || 0).toFixed(2)),
      totalAmount: Number(Number(payload.totalAmount || 0).toFixed(2)),
      status: payload.refundMode === 'Credit Note' ? 'Issued' : 'Refunded',
      notes: payload.notes || '',
    };

    setSalesReturns((prev) => [newReturn, ...prev]);

    if (newReturn.restock && items.length > 0) {
      setProducts((prev) =>
        prev.map((prod) => {
          const backQty = items
            .filter((it) => it.productId === prod.id)
            .reduce((s, it) => s + Number(it.qty || 0), 0);
          if (!backQty) return prod;
          return { ...prod, qty: Number(prod.qty) + backQty };
        })
      );
    }

    setLedgerEntries((prev) => [
      {
        id: `ACC-${100 + prev.length + 1}`,
        date: today,
        voucherNo: id,
        type: 'Credit Note',
        account: newReturn.customerName,
        mode: newReturn.refundMode,
        debit: newReturn.totalAmount,
        credit: 0,
        branchId,
        narration: `Sales return ${id}${newReturn.invoiceNo ? ` against ${newReturn.invoiceNo}` : ''}`,
      },
      ...prev,
    ]);

    return newReturn;
  };

  const addQuotation = (payload) => {
    const today = payload.date || new Date().toISOString().slice(0, 10);
    const id = `QTN-2026-${String(201 + quotations.length).padStart(4, '0')}`;
    const branchId =
      payload.branchId || (selectedBranch === 'ALL' ? DEFAULT_STORE_ID : selectedBranch);

    const newQuote = {
      id,
      date: today,
      validUntil: payload.validUntil || today,
      branchId,
      customerId: payload.customerId || '',
      customerName: String(payload.customerName || 'Walk-in Customer').trim() || 'Walk-in Customer',
      customerPhone: payload.customerPhone || '',
      customerGstin: payload.customerGstin || '',
      taxMode: payload.taxMode || 'INTRA',
      items: Array.isArray(payload.items) ? payload.items : [],
      subtotal: Number(Number(payload.subtotal || 0).toFixed(2)),
      gstAmount: Number(Number(payload.gstAmount || 0).toFixed(2)),
      totalAmount: Number(Number(payload.totalAmount || 0).toFixed(2)),
      notes: payload.notes || '',
      status: payload.status || 'Draft',
      convertedInvoiceNo: '',
    };

    setQuotations((prev) => [newQuote, ...prev]);
    return newQuote;
  };

  const updateQuotationStatus = (id, status) => {
    setQuotations((prev) => prev.map((q) => (q.id === id ? { ...q, status } : q)));
  };

  const addSupplier = (sup) => {
    const nextSup = {
      id: `VND-${400 + suppliers.length + 1}`,
      branchId: sup.branchId || (selectedBranch === 'ALL' ? DEFAULT_STORE_ID : selectedBranch),
      group: sup.group || 'IT & POS Hardware',
      name: sup.name,
      contactPerson: sup.contactPerson || 'Manager',
      phone: sup.phone,
      email: sup.email || '',
      gstin: sup.gstin || '',
      openingBalance: Number(sup.openingBalance || 0),
      totalPurchases: 0,
      paidAmount: 0,
      city: sup.city || 'Kochi',
      state: sup.state || 'Kerala',
      address: sup.address || '',
      creditDays: Number(sup.creditDays || 30),
    };
    setSuppliers((prev) => [nextSup, ...prev]);
    return nextSup;
  };

  const addExpense = (exp) => {
    const nextExp = {
      id: `EXP-${905 + expenses.length}`,
      branchId: exp.branchId || (selectedBranch === 'ALL' ? DEFAULT_STORE_ID : selectedBranch),
      title: exp.title,
      category: exp.category || 'Office Expenses',
      amount: Number(exp.amount || 0),
      date: exp.date || new Date().toISOString().slice(0, 10),
      paymentMode: exp.paymentMode || 'Cash',
      reference: exp.reference || `REF-${Date.now().toString().slice(-4)}`,
      submittedBy: exp.submittedBy || 'Admin',
      notes: exp.notes || '',
      files: Array.isArray(exp.files) ? exp.files : [],
      status: 'Pending',
    };
    setExpenses((prev) => [nextExp, ...prev]);
    return nextExp;
  };

  const updateExpenseStatus = (id, status) => {
    setExpenses((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));
  };

  const addEmployee = (emp) => {
    const nextEmp = {
      id: `EMP-${1010 + employees.length}`,
      name: emp.name,
      role: emp.role || 'Staff',
      designation: emp.designation || 'Executive',
      department: emp.department || 'Retail Counter',
      branchId: emp.branchId || (selectedBranch === 'ALL' ? DEFAULT_STORE_ID : selectedBranch),
      email: emp.email || '',
      phone: emp.phone || '',
      basicSalary: Number(emp.basicSalary || 20000),
      allowances: Number(emp.allowances || 2000),
      joinDate: emp.joinDate || '2026-12-15',
      shift: emp.shift || 'Morning (09:00 AM - 06:00 PM)',
      status: 'Active',
    };
    setEmployees((prev) => [nextEmp, ...prev]);
    setUserSettings((prev) => [
      { ...nextEmp, twoFactor: false, modules: 'POS Billing & Stock' },
      ...prev,
    ]);
    return nextEmp;
  };

  const updateUserAccount = (id, patch) => {
    setEmployees((prev) => prev.map((e) => (e.id === id ? { ...e, ...patch } : e)));
    setUserSettings((prev) => prev.map((u) => (u.id === id ? { ...u, ...patch } : u)));
  };

  const createUserAccount = (userPayload, attachedDocs = []) => {
    const rawId = String(userPayload.userId || '').trim().replace(/^EMP-/i, '');
    const id = `EMP-${rawId || Date.now().toString().slice(-3)}`;
    const name = String(userPayload.fullName || '').trim() || 'New User';
    const branch = branches[0]?.name || 'Main Store';
    const branchShort = branch;
    const today = new Date().toISOString().slice(0, 10);

    const newUser = {
      id,
      name,
      role: userPayload.role || 'Staff',
      branch,
      email: String(userPayload.email || '').trim() || `${id.toLowerCase()}@skyebyte.in`,
      phone: String(userPayload.phone || '').trim() || '—',
      salary: Number(userPayload.salaryAmount || 0),
      salaryType: userPayload.salaryType || 'Monthly Wage',
      joined: userPayload.joiningDate || today,
      avatarBg: '#1d4ed8',
      photoPreview: userPayload.photoPreview || '',
      permissions: normalizePermissions(userPayload.permissions, userPayload.role || 'Staff'),
    };

    setUserAccounts((prev) => [newUser, ...prev]);

    if (attachedDocs.length > 0) {
      const vaultDocs = attachedDocs.map((doc, idx) => ({
        id: doc.id || `DOC-${Date.now().toString().slice(-4)}-${idx + 1}`,
        employeeName: name,
        branch: branchShort,
        employeeId: id,
        documentName: doc.name,
        category: doc.type || 'Identity Proof',
        size: doc.size || 0,
        mimeType: doc.mimeType || '',
        dataUrl: doc.dataUrl || '',
        uploadedDate: today,
        uploadedBy: 'Admin',
      }));
      setUserDocuments((prev) => [...vaultDocs, ...prev]);
    }

    return newUser;
  };

  const updateUserAccountRecord = (id, patch) => {
    setUserAccounts((prev) =>
      prev.map((u) => {
        if (u.id !== id) return u;
        const nextRole = patch.role || u.role || 'Staff';
        return {
          ...u,
          ...patch,
          ...(patch.permissions !== undefined
            ? { permissions: normalizePermissions(patch.permissions, nextRole) }
            : {}),
        };
      })
    );
    const branchShort = patch.branch
      ? patch.branch.trim()
      : undefined;
    if (patch.name || branchShort) {
      setUserDocuments((prev) =>
        prev.map((doc) =>
          doc.employeeId === id
            ? {
                ...doc,
                ...(patch.name ? { employeeName: patch.name } : {}),
                ...(branchShort ? { branch: branchShort } : {}),
              }
            : doc
        )
      );
    }
  };

  const removeUserAccount = (userId) => {
    if (!userId) return;
    setUserAccounts((prev) => prev.filter((u) => u.id !== userId));
    setUserDocuments((prev) => prev.filter((doc) => doc.employeeId !== userId));
  };

  const addUserDocument = (doc) => {
    setUserDocuments((prev) => [doc, ...prev]);
  };

  const updateUserDocumentRecord = (docId, updatedFields, extraDocs = []) => {
    const today = new Date().toISOString().slice(0, 10);
    setUserDocuments((prev) => {
      const target = prev.find((d) => d.id === docId);
      const nextList = prev.map((d) =>
        d.id === docId ? { ...d, ...updatedFields, uploadedDate: today } : d
      );
      if (!target || extraDocs.length === 0) return nextList;
      const appended = extraDocs.map((item, idx) => ({
        id: item.id || `DOC-${Date.now().toString().slice(-4)}-${idx + 1}`,
        employeeName: target.employeeName,
        branch: target.branch,
        employeeId: target.employeeId,
        documentName: item.name,
        category: item.type || target.category,
        size: item.size || 0,
        mimeType: item.mimeType || '',
        dataUrl: item.dataUrl || '',
        uploadedDate: today,
        uploadedBy: target.uploadedBy || 'Admin',
      }));
      return [...appended, ...nextList];
    });
  };

  const updateLeaveStatus = (id, status) => {
    setLeaves((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)));
  };

  const updateApprovalStatus = (id, status) => {
    setApprovals((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
  };

  const updateCompanySettings = (patch) => {
    setCompanySettings((prev) => ({ ...prev, ...patch }));
  };

  const addPersonalNote = ({ heading, notes, dueDate }) => {
    const cleanHeading = String(heading || '').trim();
    const cleanNotes = String(notes || '').trim();
    const cleanDueDate = String(dueDate || '').trim();
    if (!cleanHeading || !cleanNotes) return null;
    const newNote = {
      id: `pnote-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      heading: cleanHeading,
      notes: cleanNotes,
      dueDate: cleanDueDate,
      updatedAt: formatPersonalNoteTimestamp(),
    };
    setPersonalNotes((prev) => [newNote, ...prev]);
    return newNote;
  };

  const updatePersonalNote = (id, { heading, notes, dueDate }) => {
    const cleanHeading = String(heading || '').trim();
    const cleanNotes = String(notes || '').trim();
    if (!cleanHeading || !cleanNotes) return;
    setPersonalNotes((prev) =>
      prev.map((note) =>
        note.id === id
          ? {
              ...note,
              heading: cleanHeading,
              notes: cleanNotes,
              ...(dueDate !== undefined ? { dueDate: String(dueDate || '').trim() } : {}),
              updatedAt: formatPersonalNoteTimestamp(),
            }
          : note
      )
    );
  };

  const deletePersonalNote = (id) => {
    setPersonalNotes((prev) => prev.filter((note) => note.id !== id));
  };

  const addLedgerEntry = (entry) => {
    const next = {
      id: `ACC-${100 + ledgerEntries.length + 1}`,
      date: entry.date || '2026-12-15',
      voucherNo: entry.voucherNo || `VCH-${200 + ledgerEntries.length}`,
      type: entry.type || 'Journal',
      account: entry.account,
      mode: entry.mode || 'Cash',
      debit: Number(entry.debit || 0),
      credit: Number(entry.credit || 0),
      branchId: entry.branchId || (selectedBranch === 'ALL' ? DEFAULT_STORE_ID : selectedBranch),
      narration: entry.narration || '',
    };
    setLedgerEntries((prev) => [next, ...prev]);
    return next;
  };

  const addDelivery = (payload) => {
    const seq = 101 + deliveries.length;
    const billAmount = Number(Number(payload.billAmount || 0).toFixed(2));
    const isReceived = payload.paymentStatus === 'Received';
    const approvalStatus = payload.approvalStatus || 'Pending';
    const isApproved = approvalStatus === 'Approved';
    const nowLabel = formatPersonalNoteTimestamp();
    const newDelivery = {
      id: `DEL-2026-${seq}`,
      branchId: payload.branchId || DEFAULT_STORE_ID,
      billId: String(payload.billId || '').trim() || '—',
      customerName: String(payload.customerName || 'Walk-in Customer').trim() || 'Walk-in Customer',
      customerPhone: String(payload.customerPhone || '').trim(),
      location: String(payload.location || '').trim(),
      houseNo: String(payload.houseNo || '').trim(),
      area: String(payload.area || '').trim(),
      pincode: String(payload.pincode || '').trim(),
      landmark: String(payload.landmark || '').trim(),
      deliveryPersonId: payload.deliveryPersonId || '',
      deliveryPersonName: String(payload.deliveryPersonName || (isApproved ? 'Unassigned' : '')).trim(),
      deliveryPersonPhone: String(payload.deliveryPersonPhone || '').trim(),
      deliveryPersonRole: String(payload.deliveryPersonRole || '').trim(),
      deliverySelected: payload.deliverySelected !== undefined ? Boolean(payload.deliverySelected) : true,
      approvalStatus,
      scheduledDate: payload.scheduledDate || new Date().toISOString().slice(0, 10),
      paymentMode: payload.paymentMode || 'Cash',
      billAmount,
      paidAmount: isReceived ? billAmount : Number(Number(payload.paidAmount || 0).toFixed(2)),
      paymentStatus: isReceived ? 'Received' : 'Pending',
      deliveryStatus: isApproved ? 'Assigned' : 'Pending Approval',
      notes: String(payload.notes || '').trim(),
      createdAt: nowLabel,
      approvedAt: isApproved ? nowLabel : '',
      deliveredAt: '',
      paymentReceivedAt: isReceived ? nowLabel : '',
    };
    setDeliveries((prev) => [newDelivery, ...prev]);
    return newDelivery;
  };

  const approveDeliveryRequest = (deliveryId, staff) => {
    const nowLabel = formatPersonalNoteTimestamp();
    setDeliveries((prev) =>
      prev.map((d) =>
        d.id === deliveryId
          ? {
              ...d,
              approvalStatus: 'Approved',
              deliveryStatus: 'Assigned',
              approvedAt: d.approvedAt || nowLabel,
              deliveryPersonId: staff.deliveryPersonId || '',
              deliveryPersonName: String(staff.deliveryPersonName || '').trim() || 'Unassigned',
              deliveryPersonPhone: String(staff.deliveryPersonPhone || '').trim(),
              deliveryPersonRole: String(staff.deliveryPersonRole || '').trim(),
            }
          : d
      )
    );
  };

  const assignDeliveryPerson = (deliveryId, staff) => {
    setDeliveries((prev) =>
      prev.map((d) =>
        d.id === deliveryId
          ? {
              ...d,
              deliveryPersonId: staff.deliveryPersonId || '',
              deliveryPersonName: String(staff.deliveryPersonName || 'Unassigned').trim() || 'Unassigned',
              deliveryPersonPhone: String(staff.deliveryPersonPhone || '').trim(),
              deliveryPersonRole: String(staff.deliveryPersonRole || '').trim(),
            }
          : d
      )
    );
  };

  const markDeliverySuccess = (deliveryId) => {
    const nowLabel = formatPersonalNoteTimestamp();
    setDeliveries((prev) =>
      prev.map((d) =>
        d.id === deliveryId
          ? { ...d, deliveryStatus: 'Delivered', deliveredAt: d.deliveredAt || nowLabel }
          : d
      )
    );
  };

  const addTechnician = ({ name, company, phone, address, services }) => {
    const cleanName = String(name || '').trim();
    const cleanCompany = String(company || '').trim();
    const cleanPhone = String(phone || '').trim();
    const cleanAddress = String(address || '').trim();
    const cleanServices = String(services || '').trim();
    if (!cleanName || !cleanCompany || !cleanServices) return null;
    const newTech = {
      id: `TECH-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: cleanName,
      company: cleanCompany,
      phone: cleanPhone,
      address: cleanAddress,
      services: cleanServices,
      createdAt: formatPersonalNoteTimestamp(),
    };
    setTechnicians((prev) => [newTech, ...prev]);
    return newTech;
  };

  const updateTechnician = (id, { name, company, phone, address, services }) => {
    const cleanName = String(name || '').trim();
    const cleanCompany = String(company || '').trim();
    const cleanPhone = String(phone || '').trim();
    const cleanAddress = String(address || '').trim();
    const cleanServices = String(services || '').trim();
    if (!id || !cleanName || !cleanCompany || !cleanServices) return;
    setTechnicians((prev) =>
      prev.map((tech) =>
        tech.id === id
          ? {
              ...tech,
              name: cleanName,
              company: cleanCompany,
              phone: cleanPhone,
              address: cleanAddress,
              services: cleanServices,
              updatedAt: formatPersonalNoteTimestamp(),
            }
          : tech
      )
    );
  };

  const deleteTechnician = (id) => {
    setTechnicians((prev) => prev.filter((tech) => tech.id !== id));
  };

  const markDeliveryPaymentReceived = (deliveryId, paymentMethod) => {
    const target = deliveries.find((d) => d.id === deliveryId);
    if (!target || target.paymentStatus === 'Received') return;
    const nowLabel = formatPersonalNoteTimestamp();
    const mode = paymentMethod || target.paymentMode || 'Cash';
    const balance = Math.max(
      0,
      Number(((Number(target.billAmount) || 0) - (Number(target.paidAmount) || 0)).toFixed(2))
    );

    setDeliveries((prev) =>
      prev.map((d) =>
        d.id === deliveryId
          ? {
              ...d,
              paymentMode: mode,
              paidAmount: Number(d.billAmount || 0),
              paymentStatus: 'Received',
              paymentReceivedAt: d.paymentReceivedAt || nowLabel,
            }
          : d
      )
    );

    // Sync with matching sales invoice if it still has an unpaid balance
    if (target.billId && balance > 0.01) {
      const matchedBill = salesBills.find((b) => b.id === target.billId);
      if (matchedBill && String(matchedBill.status).toLowerCase() !== 'paid') {
        recordInvoicePayment({
          invoiceId: matchedBill.id,
          amount: balance,
          paymentMethod: String(mode || '').toLowerCase().includes('cod')
            ? 'Cash'
            : mode,
          notes: `Collected on delivery (${target.id})`,
        });
      }
    }
  };

  return (
    <ErpContext.Provider
      value={{
        companySettings,
        updateCompanySettings,
        branches,
        addBranch,
        updateBranch,
        selectedBranch,
        setSelectedBranch,
        selectedMonth,
        setSelectedMonth,
        filterByBranch,
        getBranchName,
        products,
        addProduct,
        adjustProductStock,
        stockInboxRequests,
        acceptStockInboxRequest,
        updateStockInboxRequest,
        purchases,
        addPurchase,
        updatePurchaseStatus,
        suppliers,
        addSupplier,
        customers,
        addCustomer,
        updateCustomer,
        recordCustomerBillPayment,
        salesBills,
        createSalesBill,
        recordInvoicePayment,
        salesReturns,
        addSalesReturn,
        quotations,
        addQuotation,
        updateQuotationStatus,
        expenses,
        addExpense,
        updateExpenseStatus,
        employees,
        addEmployee,
        userSettings,
        updateUserAccount,
        userAccounts,
        createUserAccount,
        updateUserAccountRecord,
        removeUserAccount,
        userDocuments,
        addUserDocument,
        updateUserDocumentRecord,
        attendance,
        leaves,
        updateLeaveStatus,
        approvals,
        updateApprovalStatus,
        ledgerEntries,
        addLedgerEntry,
        loginLogs,
        personalNotes,
        addPersonalNote,
        updatePersonalNote,
        deletePersonalNote,
        deliveries,
        addDelivery,
        approveDeliveryRequest,
        assignDeliveryPerson,
        markDeliverySuccess,
        markDeliveryPaymentReceived,
        technicians,
        addTechnician,
        updateTechnician,
        deleteTechnician,
      }}
    >
      {children}
    </ErpContext.Provider>
  );
}

export function useErp() {
  const ctx = useContext(ErpContext);
  if (!ctx) {
    throw new Error('useErp must be used inside ErpProvider');
  }
  return ctx;
}
