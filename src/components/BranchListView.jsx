import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import './BranchListView.css';
import {
  Building2,
  ChevronRight,
  ArrowLeft,
  Pencil,
  Trash2,
  Landmark,
  QrCode,
  X,
  AlertTriangle,
  Plus,
  Upload,
} from 'lucide-react';
import {
  COUNTRIES,
  COUNTRY_STATES_MAP,
  getCountryFieldMeta,
  getDefaultStateForCountry,
  lookupLocationByPincode,
  resolveLocationByPincode,
} from '../data/branchData';

const INITIAL_BRANCHES = [
  {
    id: 'br-kochi',
    branchCode: 'SB-KOC-01',
    name: 'Kochi Branch',
    country: 'India',
    state: 'Kerala',
    pincode: '682011',
    contactNo: '+91 484 235 8810',
    gstin: '32AABCS1429B1Z5',
    email: 'skyebyte.kochi@gmail.com',
    address: '42/188 Marine Drive, Ernakulam, Kochi, Kerala 682011',
    bankName: 'HDFC Bank',
    accountHolderName: 'SKYOBYTE RETAIL PVT LTD',
    accountNumber: '50200048192834',
    ifscCode: 'HDFC0000020',
    bankBranchName: 'MG Road Branch, Kochi',
    upiId: 'skyebyte.kochi@okhdfcbank',
    upiNumber: '+91 484 235 8810',
    upiQr: '',
    employees: [
      {
        id: 'EMP-101',
        name: 'Meera Nair',
        role: 'HR',
        email: 'meera.hr@skyebyte.in',
        phone: '+91 98470 11223',
        salary: 34000,
        joined: '2024-03-14',
        avatarBg: '#1d4ed8',
      },
      {
        id: 'EMP-102',
        name: 'Pranav Menon',
        role: 'Accountant',
        email: 'pranav.acc@skyebyte.in',
        phone: '+91 98471 33445',
        salary: 28500,
        joined: '2024-05-02',
        avatarBg: '#b45309',
      },
      {
        id: 'EMP-103',
        name: 'Jithin Antony',
        role: 'Staff',
        email: 'jithin.pos@skyebyte.in',
        phone: '+91 97450 55667',
        salary: 16500,
        joined: '2025-01-10',
        avatarBg: '#4338ca',
      },
      {
        id: 'EMP-104',
        name: 'Anjali Krishnan',
        role: 'Staff',
        email: 'anjali.pos@skyebyte.in',
        phone: '+91 96330 77889',
        salary: 17000,
        joined: '2025-02-18',
        avatarBg: '#0f766e',
      },
    ],
  },
  {
    id: 'br-kannur',
    branchCode: 'SB-KAN-02',
    name: 'Kannur Branch',
    country: 'India',
    state: 'Kerala',
    pincode: '670001',
    contactNo: '+91 497 270 4412',
    gstin: '32AABCS1429B2Z3',
    email: 'skyebyte.kannur@gmail.com',
    address: '2nd Floor, Fort Road Plaza, Kannur, Kerala 670001',
    bankName: 'State Bank of India',
    accountHolderName: 'SKYOBYTE RETAIL PVT LTD',
    accountNumber: '391044829104',
    ifscCode: 'SBIN0000854',
    bankBranchName: 'Fort Road Branch, Kannur',
    upiId: 'skyebyte.kannur@oksbi',
    upiNumber: '+91 497 270 4412',
    upiQr: '',
    employees: [
      {
        id: 'EMP-201',
        name: 'Fathima Rasheed',
        role: 'Accountant',
        email: 'fathima.acc@skyebyte.in',
        phone: '+91 94462 33445',
        salary: 25000,
        joined: '2024-07-11',
        avatarBg: '#b45309',
      },
      {
        id: 'EMP-202',
        name: 'Vishnu Narayanan',
        role: 'Staff',
        email: 'vishnu.pos@skyebyte.in',
        phone: '+91 94470 88991',
        salary: 16500,
        joined: '2025-03-04',
        avatarBg: '#1d4ed8',
      },
    ],
  },
  {
    id: 'br-kozhikode',
    branchCode: 'SB-KOZ-03',
    name: 'Kozhikode Branch',
    country: 'India',
    state: 'Kerala',
    pincode: '673004',
    contactNo: '+91 495 272 6610',
    gstin: '32AABCS1429B3Z1',
    email: 'skyebyte.kozhikode@gmail.com',
    address: 'Hilite Business Park, Thondayad Bypass, Kozhikode, Kerala 673004',
    bankName: 'Federal Bank',
    accountHolderName: 'SKYOBYTE RETAIL PVT LTD',
    accountNumber: '14020200091823',
    ifscCode: 'FDRL0001104',
    bankBranchName: 'Mavoor Road Branch, Kozhikode',
    upiId: 'skyebyte.kozhikode@okicici',
    upiNumber: '+91 495 272 6610',
    upiQr: '',
    employees: [
      {
        id: 'EMP-301',
        name: 'Arjun Dev',
        role: 'Accountant',
        email: 'arjun.acc@skyebyte.in',
        phone: '+91 97440 77881',
        salary: 26000,
        joined: '2024-09-01',
        avatarBg: '#b45309',
      },
      {
        id: 'EMP-302',
        name: 'Jincy Joseph',
        role: 'Staff',
        email: 'jincy.pos@skyebyte.in',
        phone: '+91 97470 65432',
        salary: 18000,
        joined: '2025-04-15',
        avatarBg: '#047857',
      },
    ],
  },
  {
    id: 'br-tvm',
    branchCode: 'SB-TVM-04',
    name: 'Thiruvananthapuram Branch',
    country: 'India',
    state: 'Kerala',
    pincode: '695001',
    contactNo: '+91 471 233 9920',
    gstin: '32AABCS1429B4Z9',
    email: 'skyebyte.tvm@gmail.com',
    address: 'Statue Junction, MG Road, Thiruvananthapuram, Kerala 695001',
    bankName: 'ICICI Bank',
    accountHolderName: 'SKYOBYTE RETAIL PVT LTD',
    accountNumber: '004205009182',
    ifscCode: 'ICIC0000042',
    bankBranchName: 'Statue Branch, Thiruvananthapuram',
    upiId: 'skyebyte.tvm@okaxis',
    upiNumber: '+91 471 233 9920',
    upiQr: '',
    employees: [
      {
        id: 'EMP-401',
        name: 'Divya Pillai',
        role: 'HR',
        email: 'divya.hr@skyebyte.in',
        phone: '+91 97465 99001',
        salary: 24000,
        joined: '2024-08-20',
        avatarBg: '#1d4ed8',
      },
      {
        id: 'EMP-403',
        name: 'Athira Mohan',
        role: 'Staff',
        email: 'athira.pos@skyebyte.in',
        phone: '+91 97461 54321',
        salary: 16800,
        joined: '2025-05-12',
        avatarBg: '#3730a3',
      },
    ],
  },
];

export default function BranchListView() {
  const location = useLocation();
  const [branches, setBranches] = useState(INITIAL_BRANCHES);
  const [selectedBranchId, setSelectedBranchId] = useState(
    () => location.state?.selectedBranchId || null
  );
  const [toast, setToast] = useState('');

  // Create New Branch Form State
  const [country, setCountry] = useState('India');
  const [stateName, setStateName] = useState(() => getDefaultStateForCountry('India'));
  const [pincode, setPincode] = useState('');
  const [pincodeStatus, setPincodeStatus] = useState('');
  const [branchCode, setBranchCode] = useState('');
  const [branchName, setBranchName] = useState('');
  const [address, setAddress] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [email, setEmail] = useState('');
  const [taxNumber, setTaxNumber] = useState('');

  const [bankName, setBankName] = useState('');
  const [accountHolderName, setAccountHolderName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [ifscCode, setIfscCode] = useState('');
  const [bankBranch, setBankBranch] = useState('');

  const [upiId, setUpiId] = useState('');
  const [upiNumber, setUpiNumber] = useState('');
  const [upiQr, setUpiQr] = useState('');

  const lookupAbortRef = useRef(null);
  const editLookupAbortRef = useRef(null);
  const toastTimerRef = useRef(null);

  // Detail section refs for smooth jump navigation
  const detailScrollRef = useRef(null);
  const infoSectionRef = useRef(null);
  const bankSectionRef = useRef(null);
  const upiSectionRef = useRef(null);

  // Branch Edit & Delete Confirm modals
  const [editingBranch, setEditingBranch] = useState(null);
  const [editPincodeStatus, setEditPincodeStatus] = useState('');
  const [confirmDeleteBranch, setConfirmDeleteBranch] = useState(null);

  useEffect(() => {
    return () => {
      lookupAbortRef.current?.abort();
      editLookupAbortRef.current?.abort();
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (selectedBranchId && detailScrollRef.current) {
      detailScrollRef.current.scrollTo({ top: 0 });
    }
  }, [selectedBranchId]);

  const stateOptions = COUNTRY_STATES_MAP[country] || [];
  const fieldMeta = getCountryFieldMeta(country);

  const selectedBranch = useMemo(
    () => branches.find((b) => b.id === selectedBranchId) || null,
    [branches, selectedBranchId]
  );

  const showToast = (msg) => {
    setToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(''), 3200);
  };

  const scrollDetailToSection = (sectionRef) => {
    const container = detailScrollRef.current;
    const target = sectionRef?.current;
    if (!container || !target) return;
    const containerTop = container.getBoundingClientRect().top;
    const targetTop = target.getBoundingClientRect().top;
    const nextTop = container.scrollTop + (targetTop - containerTop) - 10;
    container.scrollTo({ top: Math.max(0, nextTop), behavior: 'smooth' });
  };

  // ---- Create Branch Handlers ----
  const handleCountryChange = (nextCountry) => {
    lookupAbortRef.current?.abort();
    setCountry(nextCountry);
    setStateName(getDefaultStateForCountry(nextCountry));
    setPincode('');
    setPincodeStatus('');
  };

  const handlePincodeChange = async (rawValue) => {
    const cleanValue =
      country === 'India'
        ? rawValue.replace(/\D+/g, '').slice(0, 6)
        : rawValue.slice(0, fieldMeta.pincodeMaxLength);

    setPincode(cleanValue);
    lookupAbortRef.current?.abort();

    const localMatch = resolveLocationByPincode(country, cleanValue);
    if (localMatch.found) {
      setAddress(localMatch.address);
      if (localMatch.state && stateOptions.includes(localMatch.state)) {
        setStateName(localMatch.state);
      }
      setPincodeStatus('Auto-filled');
      return;
    }

    if (country === 'India' && /^\d{6}$/.test(cleanValue)) {
      const controller = new AbortController();
      lookupAbortRef.current = controller;
      setPincodeStatus('Fetching area...');
      const remoteMatch = await lookupLocationByPincode(
        country,
        cleanValue,
        controller.signal
      );
      if (controller.signal.aborted) return;
      if (remoteMatch.found) {
        setAddress(remoteMatch.address);
        if (remoteMatch.state && stateOptions.includes(remoteMatch.state)) {
          setStateName(remoteMatch.state);
        }
        setPincodeStatus('Auto-filled');
      } else {
        setPincodeStatus('');
      }
      return;
    }

    setPincodeStatus('');
  };

  const handleUpiQrUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setUpiQr(String(reader.result || ''));
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleResetCreateForm = () => {
    lookupAbortRef.current?.abort();
    setCountry('India');
    setStateName(getDefaultStateForCountry('India'));
    setPincode('');
    setPincodeStatus('');
    setBranchCode('');
    setBranchName('');
    setAddress('');
    setContactNumber('');
    setEmail('');
    setTaxNumber('');
    setBankName('');
    setAccountHolderName('');
    setAccountNumber('');
    setIfscCode('');
    setBankBranch('');
    setUpiId('');
    setUpiNumber('');
    setUpiQr('');
  };

  const handleCreateBranch = (e) => {
    e.preventDefault();
    if (
      !branchName.trim() ||
      !branchCode.trim() ||
      !stateName.trim() ||
      !pincode.trim() ||
      !address.trim() ||
      !contactNumber.trim() ||
      !email.trim() ||
      !taxNumber.trim() ||
      !bankName.trim() ||
      !accountHolderName.trim() ||
      !accountNumber.trim() ||
      !ifscCode.trim()
    ) {
      return;
    }

    const newBranch = {
      id: `br-${Date.now()}`,
      branchCode: branchCode.trim().toUpperCase(),
      name: branchName.trim(),
      country,
      state: stateName,
      pincode: pincode.trim(),
      contactNo: contactNumber.trim(),
      gstin: taxNumber.trim().toUpperCase(),
      email: email.trim(),
      address: address.trim(),
      bankName: bankName.trim(),
      accountHolderName: accountHolderName.trim(),
      accountNumber: accountNumber.trim(),
      ifscCode: ifscCode.trim().toUpperCase(),
      bankBranchName: bankBranch.trim(),
      upiId: upiId.trim(),
      upiNumber: upiNumber.trim(),
      upiQr,
      employees: [],
    };

    setBranches((prev) => [...prev, newBranch]);
    handleResetCreateForm();
    showToast(`Created "${newBranch.name}" successfully.`);
  };

  // ---- Branch Edit / Delete & Employee Handlers ----
  const openEditBranchModal = (branch) => {
    editLookupAbortRef.current?.abort();
    setEditPincodeStatus('');
    setEditingBranch({ ...branch });
  };

  const closeEditBranchModal = () => {
    editLookupAbortRef.current?.abort();
    setEditPincodeStatus('');
    setEditingBranch(null);
  };

  const handleEditCountryChange = (nextCountry) => {
    editLookupAbortRef.current?.abort();
    setEditPincodeStatus('');
    setEditingBranch((prev) => ({
      ...prev,
      country: nextCountry,
      state: getDefaultStateForCountry(nextCountry),
      pincode: '',
    }));
  };

  const handleEditPincodeChange = async (rawValue) => {
    if (!editingBranch) return;
    const activeCountry = editingBranch.country || 'India';
    const meta = getCountryFieldMeta(activeCountry);
    const editStates = COUNTRY_STATES_MAP[activeCountry] || [];
    const cleanValue =
      activeCountry === 'India'
        ? rawValue.replace(/\D+/g, '').slice(0, 6)
        : rawValue.slice(0, meta.pincodeMaxLength);

    setEditingBranch((prev) => ({ ...prev, pincode: cleanValue }));
    editLookupAbortRef.current?.abort();

    const localMatch = resolveLocationByPincode(activeCountry, cleanValue);
    if (localMatch.found) {
      setEditingBranch((prev) => ({
        ...prev,
        pincode: cleanValue,
        address: localMatch.address,
        state:
          localMatch.state && editStates.includes(localMatch.state)
            ? localMatch.state
            : prev.state,
      }));
      setEditPincodeStatus('Auto-filled');
      return;
    }

    if (activeCountry === 'India' && /^\d{6}$/.test(cleanValue)) {
      const controller = new AbortController();
      editLookupAbortRef.current = controller;
      setEditPincodeStatus('Fetching area...');
      const remoteMatch = await lookupLocationByPincode(
        activeCountry,
        cleanValue,
        controller.signal
      );
      if (controller.signal.aborted) return;
      if (remoteMatch.found) {
        setEditingBranch((prev) => ({
          ...prev,
          address: remoteMatch.address,
          state:
            remoteMatch.state && editStates.includes(remoteMatch.state)
              ? remoteMatch.state
              : prev.state,
        }));
        setEditPincodeStatus('Auto-filled');
      } else {
        setEditPincodeStatus('');
      }
      return;
    }

    setEditPincodeStatus('');
  };

  const handleEditUpiQrUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () =>
      setEditingBranch((prev) => ({ ...prev, upiQr: String(reader.result || '') }));
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSaveBranchEdit = (e) => {
    e.preventDefault();
    if (!editingBranch) return;
    const cleaned = {
      ...editingBranch,
      branchCode: editingBranch.branchCode.trim().toUpperCase(),
      name: editingBranch.name.trim(),
      gstin: (editingBranch.gstin || '').trim().toUpperCase(),
      ifscCode: (editingBranch.ifscCode || '').trim().toUpperCase(),
    };
    setBranches((prev) =>
      prev.map((b) => (b.id === cleaned.id ? cleaned : b))
    );
    showToast(`Updated "${cleaned.name}" details.`);
    closeEditBranchModal();
  };

  const handleConfirmDeleteBranch = () => {
    if (!confirmDeleteBranch) return;
    const deletedName = confirmDeleteBranch.name;
    setBranches((prev) => prev.filter((b) => b.id !== confirmDeleteBranch.id));
    setConfirmDeleteBranch(null);
    setSelectedBranchId(null);
    showToast(`Deleted "${deletedName}".`);
  };

  const editBranchMeta = getCountryFieldMeta(editingBranch?.country || 'India');
  const editBranchStates = COUNTRY_STATES_MAP[editingBranch?.country || 'India'] || [];

  // ================= VIEW 1: EXISTING BRANCHES + CREATE NEW BRANCH =================
  if (!selectedBranch) {
    return (
      <div className="bl-page">
        {/* Pinned Page Header */}
        <div className="bl-page-header">
          <div className="bl-header-title-group">
            <h1 className="bl-page-title">Branch Management</h1>
            <p className="bl-page-subtitle">
              Select a branch to inspect details, or register a new retail branch.
            </p>
          </div>
          <span className="bl-count-pill">
            <Building2 size={13} className="bl-blue-icon" />
            <span>{branches.length} Branches</span>
          </span>
        </div>

        {toast && <div className="bl-toast">{toast}</div>}

        {/* Pinned Card 1: Existing Branches */}
        <div className="bl-selector-card">
          <div className="bl-selector-head">
            <h2 className="bl-selector-title">Existing Branches</h2>
            <span className="bl-selector-hint">
              Select a branch to view full details
            </span>
          </div>

          <div className="bl-branch-pills">
            {branches.length === 0 ? (
              <div className="bl-empty-branches">
                No branches available. Use the form below to create one.
              </div>
            ) : (
              branches.map((branch) => (
                <button
                  key={branch.id}
                  type="button"
                  className="bl-branch-chip"
                  onClick={() => setSelectedBranchId(branch.id)}
                >
                  <span className="bl-chip-left">
                    <span className="bl-chip-icon-box">
                      <Building2 size={15} />
                    </span>
                    <span className="bl-chip-meta">
                      <span className="bl-chip-name">{branch.name}</span>
                      <span className="bl-chip-code">{branch.branchCode}</span>
                    </span>
                  </span>
                  <ChevronRight size={15} className="bl-chip-arrow" />
                </button>
              ))
            )}
          </div>
        </div>

        {/* Fixed-Height Card 2: Create New Branch Form */}
        <form className="bl-card bl-fixed-card" onSubmit={handleCreateBranch}>
          <div className="bl-card-topbar">
            <div className="bl-card-title-group">
              <Building2 size={16} className="bl-blue-icon" />
              <h2 className="bl-card-title">Create New Branch</h2>
            </div>
            <span className="bl-required-hint">* Required fields</span>
          </div>

          {/* Single Unified Form Section */}
          <div className="bl-create-body bl-scroll-area">
            {/* Row 1: 5 columns (Country, State, Pincode, Branch Code, Branch Name) */}
            <div className="bl-grid-5">
              <div className="bl-form-field">
                <label className="bl-form-label">Country *</label>
                <select
                  required
                  className="bl-form-input"
                  value={country}
                  onChange={(e) => handleCountryChange(e.target.value)}
                >
                  {COUNTRIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="bl-form-field">
                <label className="bl-form-label">{fieldMeta.stateLabel} *</label>
                <select
                  required
                  className="bl-form-input"
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                >
                  {stateOptions.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div className="bl-form-field">
                <div className="bl-label-row">
                  <label className="bl-form-label">{fieldMeta.pincodeLabel} *</label>
                  {pincodeStatus && (
                    <span
                      className={
                        pincodeStatus === 'Auto-filled'
                          ? 'bl-status-auto'
                          : 'bl-status-fetch'
                      }
                    >
                      {pincodeStatus}
                    </span>
                  )}
                </div>
                <input
                  type="text"
                  inputMode={country === 'India' ? 'numeric' : 'text'}
                  required
                  maxLength={fieldMeta.pincodeMaxLength}
                  value={pincode}
                  onChange={(e) => handlePincodeChange(e.target.value)}
                  placeholder="e.g. 682016"
                  className="bl-form-input"
                />
              </div>

              <div className="bl-form-field">
                <label className="bl-form-label">Branch Code *</label>
                <input
                  type="text"
                  required
                  value={branchCode}
                  onChange={(e) => setBranchCode(e.target.value.toUpperCase())}
                  placeholder="E.G. SB-TSR-05"
                  className="bl-form-input"
                />
              </div>

              <div className="bl-form-field">
                <label className="bl-form-label">Branch Name *</label>
                <input
                  type="text"
                  required
                  value={branchName}
                  onChange={(e) => setBranchName(e.target.value)}
                  placeholder="e.g. Thrissur Branch"
                  className="bl-form-input"
                />
              </div>
            </div>

            {/* Row 2: Location/Address (span 2), Contact Number, Gmail/Email, Tax No */}
            <div className="bl-grid-5">
              <div className="bl-form-field bl-col-span-2">
                <label className="bl-form-label">Location / Address *</label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Auto-filled from pincode or enter street, city, state"
                  className="bl-form-input"
                />
              </div>

              <div className="bl-form-field">
                <label className="bl-form-label">Contact Number *</label>
                <input
                  type="text"
                  required
                  value={contactNumber}
                  onChange={(e) => setContactNumber(e.target.value)}
                  placeholder="e.g. +91 487 242 5500"
                  className="bl-form-input"
                />
              </div>

              <div className="bl-form-field">
                <label className="bl-form-label">Gmail / Email *</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. branch@gmail.com"
                  className="bl-form-input"
                />
              </div>

              <div className="bl-form-field">
                <label className="bl-form-label">{fieldMeta.taxLabel} *</label>
                <input
                  type="text"
                  required
                  value={taxNumber}
                  onChange={(e) => setTaxNumber(e.target.value.toUpperCase())}
                  placeholder="E.G. 32AABCS1429B1Z5"
                  className="bl-form-input"
                />
              </div>
            </div>

            {/* Row 3: Bank Details */}
            <div className="bl-grid-5">
              <div className="bl-form-field">
                <label className="bl-form-label">Bank Name *</label>
                <input
                  type="text"
                  required
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  placeholder="e.g. HDFC Bank"
                  className="bl-form-input"
                />
              </div>

              <div className="bl-form-field">
                <label className="bl-form-label">Account Holder Name *</label>
                <input
                  type="text"
                  required
                  value={accountHolderName}
                  onChange={(e) => setAccountHolderName(e.target.value)}
                  placeholder="SKYOBYTE RETAIL PVT LTD"
                  className="bl-form-input"
                />
              </div>

              <div className="bl-form-field">
                <label className="bl-form-label">Account Number *</label>
                <input
                  type="text"
                  required
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  placeholder="e.g. 50200048192834"
                  className="bl-form-input"
                />
              </div>

              <div className="bl-form-field">
                <label className="bl-form-label">{fieldMeta.ifscLabel} *</label>
                <input
                  type="text"
                  required
                  value={ifscCode}
                  onChange={(e) => setIfscCode(e.target.value.toUpperCase())}
                  placeholder="E.G. HDFC0001234"
                  className="bl-form-input"
                />
              </div>

              <div className="bl-form-field">
                <label className="bl-form-label">Bank Branch Name</label>
                <input
                  type="text"
                  value={bankBranch}
                  onChange={(e) => setBankBranch(e.target.value)}
                  placeholder="e.g. MG Road Branch, Kochi"
                  className="bl-form-input"
                />
              </div>
            </div>

            {/* Row 4: UPI & QR */}
            <div className="bl-grid-5">
              <div className="bl-form-field bl-col-span-2">
                <label className="bl-form-label">UPI ID</label>
                <input
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="e.g. skyebyte.thrissur@okicici"
                  className="bl-form-input"
                />
              </div>

              <div className="bl-form-field">
                <label className="bl-form-label">UPI Number</label>
                <input
                  type="text"
                  value={upiNumber}
                  onChange={(e) => setUpiNumber(e.target.value)}
                  placeholder="e.g. +91 98470 00000"
                  className="bl-form-input"
                />
              </div>

              <div className="bl-form-field bl-col-span-2">
                <label className="bl-form-label">Upload UPI QR</label>
                <div className="bl-upi-row">
                  {upiQr ? (
                    <img src={upiQr} alt="UPI QR Preview" className="bl-qr-thumb" />
                  ) : (
                    <div className="bl-qr-empty">
                      <QrCode size={16} />
                    </div>
                  )}
                  <label className="bl-upload-qr-btn">
                    <Upload size={13} />
                    <span>{upiQr ? 'Change QR' : 'Upload QR'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={handleUpiQrUpload}
                    />
                  </label>
                  {upiQr && (
                    <button
                      type="button"
                      className="bl-qr-remove"
                      onClick={() => setUpiQr('')}
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Pinned Form Footer */}
          <div className="bl-create-footer">
            <button
              type="button"
              className="bl-cancel-btn"
              onClick={handleResetCreateForm}
            >
              Reset
            </button>
            <button type="submit" className="bl-primary-btn">
              <Plus size={14} />
              <span>Create Branch</span>
            </button>
          </div>
        </form>
      </div>
    );
  }

  const selectedMeta = getCountryFieldMeta(selectedBranch.country || 'India');

  // ================= VIEW 2: SELECTED BRANCH FULL DETAILS =================
  return (
    <div className="bl-page">
      {toast && <div className="bl-toast">{toast}</div>}

      {/* Pinned Top Back Link, Branch Heading & Section Jump Pills */}
      <div className="bl-detail-head">
        <div className="bl-detail-head-left">
          <button
            type="button"
            className="bl-back-btn"
            onClick={() => setSelectedBranchId(null)}
          >
            <ArrowLeft size={14} />
            <span>Back to Branch List</span>
          </button>
          <h1 className="bl-branch-title">{selectedBranch.name}</h1>
          <span className="bl-count-pill bl-mono">{selectedBranch.branchCode}</span>
          <span className="bl-loc-pill">
            {selectedBranch.state}, {selectedBranch.country}
          </span>
        </div>

        <div className="bl-jump-group">
          <button
            type="button"
            className="bl-jump-pill"
            onClick={() => scrollDetailToSection(infoSectionRef)}
          >
            Branch Info
          </button>
          <button
            type="button"
            className="bl-jump-pill"
            onClick={() => scrollDetailToSection(bankSectionRef)}
          >
            Bank Details
          </button>
          <button
            type="button"
            className="bl-jump-pill"
            onClick={() => scrollDetailToSection(upiSectionRef)}
          >
            UPI &amp; QR
          </button>
        </div>
      </div>

      {/* Internal Scroll Container for Branch Details */}
      <div ref={detailScrollRef} className="bl-detail-scroll">
        {/* Card 1: Branch Full Details */}
        <div className="bl-card">
          <div className="bl-card-topbar">
            <div className="bl-card-title-group">
              <Building2 size={16} className="bl-blue-icon" />
              <h2 className="bl-card-title">Branch Full Details</h2>
            </div>

            <div className="bl-top-actions">
              <button
                type="button"
                className="bl-delete-btn"
                onClick={() => setConfirmDeleteBranch(selectedBranch)}
              >
                <Trash2 size={13} />
                <span>Delete</span>
              </button>

              <button
                type="button"
                className="bl-edit-btn"
                onClick={() => openEditBranchModal(selectedBranch)}
              >
                <Pencil size={13} />
                <span>Edit</span>
              </button>
            </div>
          </div>

          <div className="bl-sections-stack">
            {/* Sub-box 1: Core & Location Info */}
            <div ref={infoSectionRef} className="bl-sub-box">
              <div className="bl-grid-3">
                <div className="bl-field">
                  <span className="bl-label">COUNTRY</span>
                  <span className="bl-val">{selectedBranch.country || '—'}</span>
                </div>
                <div className="bl-field">
                  <span className="bl-label">{selectedMeta.stateLabel}</span>
                  <span className="bl-val">{selectedBranch.state || '—'}</span>
                </div>
                <div className="bl-field">
                  <span className="bl-label">{selectedMeta.pincodeLabel}</span>
                  <span className="bl-val">{selectedBranch.pincode || '—'}</span>
                </div>
                <div className="bl-field">
                  <span className="bl-label">BRANCH CODE</span>
                  <span className="bl-val bl-mono">{selectedBranch.branchCode || '—'}</span>
                </div>
                <div className="bl-field">
                  <span className="bl-label">BRANCH NAME</span>
                  <span className="bl-val">{selectedBranch.name || '—'}</span>
                </div>
                <div className="bl-field">
                  <span className="bl-label">CONTACT NO</span>
                  <span className="bl-val">{selectedBranch.contactNo || '—'}</span>
                </div>
                <div className="bl-field">
                  <span className="bl-label">{selectedMeta.taxLabel}</span>
                  <span className="bl-val bl-mono">{selectedBranch.gstin || '—'}</span>
                </div>
                <div className="bl-field bl-span-2">
                  <span className="bl-label">GMAIL / EMAIL</span>
                  <span className="bl-val">{selectedBranch.email || '—'}</span>
                </div>
                <div className="bl-field bl-span-3">
                  <span className="bl-label">LOCATION / ADDRESS</span>
                  <span className="bl-val">{selectedBranch.address || '—'}</span>
                </div>
              </div>
            </div>

            {/* Sub-box 2: BANK DETAILS */}
            <div ref={bankSectionRef} className="bl-sub-box">
              <div className="bl-sub-heading">
                <Landmark size={14} className="bl-blue-icon" />
                <span>BANK DETAILS</span>
              </div>
              <div className="bl-grid-3">
                <div className="bl-field">
                  <span className="bl-label">BANK NAME</span>
                  <span className="bl-val">{selectedBranch.bankName || '—'}</span>
                </div>
                <div className="bl-field">
                  <span className="bl-label">ACCOUNT HOLDER NAME</span>
                  <span className="bl-val">{selectedBranch.accountHolderName || '—'}</span>
                </div>
                <div className="bl-field">
                  <span className="bl-label">ACCOUNT NUMBER</span>
                  <span className="bl-val bl-mono">{selectedBranch.accountNumber || '—'}</span>
                </div>
                <div className="bl-field">
                  <span className="bl-label">{selectedMeta.ifscLabel}</span>
                  <span className="bl-val bl-mono">{selectedBranch.ifscCode || '—'}</span>
                </div>
                <div className="bl-field bl-span-2">
                  <span className="bl-label">BANK BRANCH NAME</span>
                  <span className="bl-val">{selectedBranch.bankBranchName || '—'}</span>
                </div>
              </div>
            </div>

            {/* Sub-box 3: UPI & QR DETAILS */}
            <div ref={upiSectionRef} className="bl-sub-box">
              <div className="bl-sub-heading">
                <QrCode size={14} className="bl-blue-icon" />
                <span>UPI &amp; QR DETAILS</span>
              </div>
              <div className="bl-grid-3">
                <div className="bl-field">
                  <span className="bl-label">UPI ID</span>
                  <span className="bl-val">{selectedBranch.upiId || '—'}</span>
                </div>
                <div className="bl-field">
                  <span className="bl-label">UPI NUMBER</span>
                  <span className="bl-val">{selectedBranch.upiNumber || '—'}</span>
                </div>
                <div className="bl-field">
                  <span className="bl-label">UPI QR CODE</span>
                  {selectedBranch.upiQr ? (
                    <img
                      src={selectedBranch.upiQr}
                      alt="Branch UPI QR"
                      className="bl-qr-thumb-lg"
                    />
                  ) : (
                    <span className="bl-val-muted">No QR uploaded</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Branch Reconfirmation Modal */}
      {confirmDeleteBranch && (
        <div
          className="bl-backdrop"
          onClick={() => setConfirmDeleteBranch(null)}
        >
          <div
            className="bl-confirm-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bl-confirm-icon-wrap">
              <AlertTriangle size={24} className="bl-confirm-icon" />
            </div>
            <h3 className="bl-confirm-title">Delete Branch?</h3>
            <p className="bl-confirm-desc">
              Are you sure you want to permanently delete{' '}
              <strong>{confirmDeleteBranch.name}</strong> (
              {confirmDeleteBranch.branchCode})? This action cannot be undone.
            </p>
            <div className="bl-confirm-actions">
              <button
                type="button"
                className="bl-cancel-btn"
                onClick={() => setConfirmDeleteBranch(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="bl-confirm-del-btn"
                onClick={handleConfirmDeleteBranch}
              >
                <Trash2 size={14} />
                <span>Yes, Delete Branch</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Branch Modal */}
      {editingBranch && (
        <div className="bl-backdrop" onClick={closeEditBranchModal}>
          <form
            className="bl-edit-modal is-wide"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSaveBranchEdit}
          >
            <div className="bl-modal-head">
              <h3>Edit Branch — {editingBranch.branchCode}</h3>
              <button
                type="button"
                className="bl-close-btn"
                onClick={closeEditBranchModal}
              >
                <X size={16} />
              </button>
            </div>

            <div className="bl-modal-body">
              <div className="bl-m-grid-3">
                <label className="bl-m-label">
                  Country *
                  <select
                    className="bl-m-input"
                    value={editingBranch.country || 'India'}
                    onChange={(e) => handleEditCountryChange(e.target.value)}
                    required
                  >
                    {COUNTRIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="bl-m-label">
                  {editBranchMeta.stateLabel} *
                  <select
                    className="bl-m-input"
                    value={editingBranch.state || ''}
                    onChange={(e) =>
                      setEditingBranch({ ...editingBranch, state: e.target.value })
                    }
                    required
                  >
                    {editBranchStates.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="bl-form-field">
                  <div className="bl-label-row">
                    <span className="bl-form-label">{editBranchMeta.pincodeLabel} *</span>
                    {editPincodeStatus && (
                      <span
                        className={
                          editPincodeStatus === 'Auto-filled'
                            ? 'bl-status-auto'
                            : 'bl-status-fetch'
                        }
                      >
                        {editPincodeStatus}
                      </span>
                    )}
                  </div>
                  <input
                    type="text"
                    inputMode={editingBranch.country === 'India' ? 'numeric' : 'text'}
                    maxLength={editBranchMeta.pincodeMaxLength}
                    className="bl-m-input"
                    value={editingBranch.pincode}
                    onChange={(e) => handleEditPincodeChange(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="bl-m-grid-3">
                <label className="bl-m-label">
                  Branch Code *
                  <input
                    type="text"
                    className="bl-m-input bl-mono"
                    value={editingBranch.branchCode}
                    onChange={(e) =>
                      setEditingBranch({
                        ...editingBranch,
                        branchCode: e.target.value.toUpperCase(),
                      })
                    }
                    required
                  />
                </label>

                <label className="bl-m-label">
                  Branch Name *
                  <input
                    type="text"
                    className="bl-m-input"
                    value={editingBranch.name}
                    onChange={(e) =>
                      setEditingBranch({ ...editingBranch, name: e.target.value })
                    }
                    required
                  />
                </label>

                <label className="bl-m-label">
                  Contact No *
                  <input
                    type="text"
                    className="bl-m-input"
                    value={editingBranch.contactNo}
                    onChange={(e) =>
                      setEditingBranch({
                        ...editingBranch,
                        contactNo: e.target.value,
                      })
                    }
                    required
                  />
                </label>
              </div>

              <div className="bl-m-grid-3">
                <label className="bl-m-label">
                  Gmail / Email *
                  <input
                    type="email"
                    className="bl-m-input"
                    value={editingBranch.email}
                    onChange={(e) =>
                      setEditingBranch({ ...editingBranch, email: e.target.value })
                    }
                    required
                  />
                </label>

                <label className="bl-m-label">
                  {editBranchMeta.taxLabel} *
                  <input
                    type="text"
                    className="bl-m-input bl-mono"
                    value={editingBranch.gstin}
                    onChange={(e) =>
                      setEditingBranch({
                        ...editingBranch,
                        gstin: e.target.value.toUpperCase(),
                      })
                    }
                    required
                  />
                </label>

                <label className="bl-m-label">
                  Location / Address *
                  <input
                    type="text"
                    className="bl-m-input"
                    value={editingBranch.address}
                    onChange={(e) =>
                      setEditingBranch({
                        ...editingBranch,
                        address: e.target.value,
                      })
                    }
                    required
                  />
                </label>
              </div>

              <div className="bl-divider-section">
                <div className="bl-sub-heading">
                  <Landmark size={14} className="bl-blue-icon" />
                  <span>BANK DETAILS</span>
                </div>
                <div className="bl-m-grid-3">
                  <label className="bl-m-label">
                    Bank Name *
                    <input
                      type="text"
                      className="bl-m-input"
                      value={editingBranch.bankName}
                      onChange={(e) =>
                        setEditingBranch({ ...editingBranch, bankName: e.target.value })
                      }
                      required
                    />
                  </label>
                  <label className="bl-m-label">
                    Account Holder Name *
                    <input
                      type="text"
                      className="bl-m-input"
                      value={editingBranch.accountHolderName}
                      onChange={(e) =>
                        setEditingBranch({
                          ...editingBranch,
                          accountHolderName: e.target.value,
                        })
                      }
                      required
                    />
                  </label>
                  <label className="bl-m-label">
                    Account Number *
                    <input
                      type="text"
                      className="bl-m-input bl-mono"
                      value={editingBranch.accountNumber}
                      onChange={(e) =>
                        setEditingBranch({
                          ...editingBranch,
                          accountNumber: e.target.value,
                        })
                      }
                      required
                    />
                  </label>
                  <label className="bl-m-label">
                    {editBranchMeta.ifscLabel} *
                    <input
                      type="text"
                      className="bl-m-input bl-mono"
                      value={editingBranch.ifscCode}
                      onChange={(e) =>
                        setEditingBranch({
                          ...editingBranch,
                          ifscCode: e.target.value.toUpperCase(),
                        })
                      }
                      required
                    />
                  </label>
                  <label className="bl-m-label bl-span-2">
                    Bank Branch Name
                    <input
                      type="text"
                      className="bl-m-input"
                      value={editingBranch.bankBranchName || ''}
                      onChange={(e) =>
                        setEditingBranch({
                          ...editingBranch,
                          bankBranchName: e.target.value,
                        })
                      }
                    />
                  </label>
                </div>
              </div>

              <div className="bl-divider-section">
                <div className="bl-sub-heading">
                  <QrCode size={14} className="bl-blue-icon" />
                  <span>UPI &amp; QR DETAILS</span>
                </div>
                <div className="bl-m-grid-3">
                  <label className="bl-m-label">
                    UPI ID
                    <input
                      type="text"
                      className="bl-m-input"
                      value={editingBranch.upiId || ''}
                      onChange={(e) =>
                        setEditingBranch({ ...editingBranch, upiId: e.target.value })
                      }
                    />
                  </label>
                  <label className="bl-m-label">
                    UPI Number
                    <input
                      type="text"
                      className="bl-m-input"
                      value={editingBranch.upiNumber || ''}
                      onChange={(e) =>
                        setEditingBranch({
                          ...editingBranch,
                          upiNumber: e.target.value,
                        })
                      }
                    />
                  </label>
                  <div className="bl-form-field">
                    <span className="bl-form-label">UPI QR Code</span>
                    <div className="bl-upi-row">
                      {editingBranch.upiQr ? (
                        <img
                          src={editingBranch.upiQr}
                          alt="UPI QR Preview"
                          className="bl-qr-thumb"
                        />
                      ) : (
                        <div className="bl-qr-empty">
                          <QrCode size={16} />
                        </div>
                      )}
                      <label className="bl-upload-qr-btn">
                        <Upload size={13} />
                        <span>{editingBranch.upiQr ? 'Change QR' : 'Upload QR'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          style={{ display: 'none' }}
                          onChange={handleEditUpiQrUpload}
                        />
                      </label>
                      {editingBranch.upiQr && (
                        <button
                          type="button"
                          className="bl-qr-remove"
                          onClick={() =>
                            setEditingBranch({ ...editingBranch, upiQr: '' })
                          }
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bl-modal-foot">
              <button
                type="button"
                className="bl-cancel-btn"
                onClick={closeEditBranchModal}
              >
                Cancel
              </button>
              <button type="submit" className="bl-primary-btn">
                Save Branch
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}