import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Edit3,
  QrCode,
  Upload,
  X,
} from 'lucide-react';
import {
  COUNTRIES,
  COUNTRY_STATES_MAP,
  FALLBACK_BRANCHES,
  getCountryFieldMeta,
  getDefaultStateForCountry,
  lookupLocationByPincode,
  normalizeBranchRecord,
  resolveLocationByPincode,
} from '../data/branchData';
import { useErp } from '../context/ErpContext';
import './branchViews.css';

export default function BranchDetailView() {
  const { branchId } = useParams();
  const navigate = useNavigate();
  const erp = useErp();

  const rawBranches = erp?.branches?.length ? erp.branches : FALLBACK_BRANCHES;
  const branches = useMemo(() => rawBranches.map(normalizeBranchRecord), [rawBranches]);
  const updateBranch = erp?.updateBranch || (() => {});

  const activeBranch = useMemo(
    () => branches.find((b) => b.id === branchId) || null,
    [branches, branchId]
  );

  // Edit Branch Modal state
  const [editing, setEditing] = useState(false);
  const [pincodeStatus, setPincodeStatus] = useState('');
  const [form, setForm] = useState(null);

  // Scroll controls state & refs
  const [isAtBottom, setIsAtBottom] = useState(false);
  const lookupAbortRef = useRef(null);
  const detailScrollRef = useRef(null);
  const overviewSectionRef = useRef(null);
  const bankSectionRef = useRef(null);
  const upiSectionRef = useRef(null);

  useEffect(() => {
    setIsAtBottom(false);
    detailScrollRef.current?.scrollTo({ top: 0 });
  }, [branchId]);

  useEffect(() => {
    return () => {
      lookupAbortRef.current?.abort();
    };
  }, []);

  const scrollDetailToSection = (sectionRef) => {
    const container = detailScrollRef.current;
    const target = sectionRef?.current;
    if (!container || !target) return;
    const containerTop = container.getBoundingClientRect().top;
    const targetTop = target.getBoundingClientRect().top;
    const nextTop = container.scrollTop + (targetTop - containerTop) - 12;
    container.scrollTo({ top: Math.max(0, nextTop), behavior: 'smooth' });
  };

  const handleDetailScroll = (e) => {
    const el = e.currentTarget;
    const nearBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 24;
    setIsAtBottom(nearBottom && el.scrollTop > 20);
  };

  const handleScrollToggle = () => {
    const el = detailScrollRef.current;
    if (!el) return;
    if (isAtBottom) {
      el.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      el.scrollBy({ top: 280, behavior: 'smooth' });
    }
  };

  const openEditModal = () => {
    if (!activeBranch) return;
    lookupAbortRef.current?.abort();
    setPincodeStatus('');
    setForm({
      country: activeBranch.country || 'India',
      state: activeBranch.state || getDefaultStateForCountry(activeBranch.country || 'India'),
      pincode: activeBranch.pincode || '',
      name: activeBranch.name || '',
      address: activeBranch.address || '',
      contactNumber: activeBranch.contactNumber || activeBranch.phone || '',
      taxNumber: activeBranch.taxNumber || activeBranch.gstin || '',
      bankDetails: {
        bankName: activeBranch.bankDetails?.bankName || '',
        accountHolderName: activeBranch.bankDetails?.accountHolderName || '',
        accountNumber: activeBranch.bankDetails?.accountNumber || '',
        ifscCode: activeBranch.bankDetails?.ifscCode || '',
        bankBranch: activeBranch.bankDetails?.bankBranch || '',
      },
      upiDetails: {
        upiId: activeBranch.upiDetails?.upiId || '',
        upiNumber: activeBranch.upiDetails?.upiNumber || '',
        upiQr: activeBranch.upiDetails?.upiQr || '',
      },
    });
    setEditing(true);
  };

  const handleEditUpiQrUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () =>
      setForm((prev) => ({
        ...prev,
        upiDetails: { ...prev.upiDetails, upiQr: String(reader.result || '') },
      }));
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleEditCountryChange = (nextCountry) => {
    lookupAbortRef.current?.abort();
    setPincodeStatus('');
    setForm((prev) => ({
      ...prev,
      country: nextCountry,
      state: getDefaultStateForCountry(nextCountry),
      pincode: '',
    }));
  };

  const handleEditPincodeChange = async (rawValue) => {
    const activeCountry = form?.country || 'India';
    const meta = getCountryFieldMeta(activeCountry);
    const statesForCountry = COUNTRY_STATES_MAP[activeCountry] || [];
    const cleanValue =
      activeCountry === 'India'
        ? rawValue.replace(/\D+/g, '').slice(0, 6)
        : rawValue.slice(0, meta.pincodeMaxLength);

    setForm((prev) => ({ ...prev, pincode: cleanValue }));
    lookupAbortRef.current?.abort();

    const localMatch = resolveLocationByPincode(activeCountry, cleanValue);
    if (localMatch.found) {
      setForm((prev) => ({
        ...prev,
        pincode: cleanValue,
        address: localMatch.address,
        state:
          localMatch.state && statesForCountry.includes(localMatch.state)
            ? localMatch.state
            : prev.state,
      }));
      setPincodeStatus('Auto-filled');
      return;
    }

    if (activeCountry === 'India' && /^\d{6}$/.test(cleanValue)) {
      const controller = new AbortController();
      lookupAbortRef.current = controller;
      setPincodeStatus('Fetching area...');
      const remoteMatch = await lookupLocationByPincode(activeCountry, cleanValue, controller.signal);
      if (controller.signal.aborted) return;
      if (remoteMatch.found) {
        setForm((prev) => ({
          ...prev,
          address: remoteMatch.address,
          state:
            remoteMatch.state && statesForCountry.includes(remoteMatch.state)
              ? remoteMatch.state
              : prev.state,
        }));
        setPincodeStatus('Auto-filled');
      } else {
        setPincodeStatus('');
      }
      return;
    }

    setPincodeStatus('');
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!activeBranch || !form) return;
    lookupAbortRef.current?.abort();
    updateBranch(activeBranch.id, {
      ...form,
      taxNumber: (form.taxNumber || '').toUpperCase(),
      bankDetails: {
        ...form.bankDetails,
        ifscCode: (form.bankDetails?.ifscCode || '').toUpperCase(),
      },
    });
    setEditing(false);
    setPincodeStatus('');
  };

  const viewFieldMeta = getCountryFieldMeta(activeBranch?.country || 'India');
  const editFieldMeta = getCountryFieldMeta(form?.country || 'India');
  const editStateOptions = COUNTRY_STATES_MAP[form?.country || 'India'] || [];

  return (
    <div className="bv-viewport">
      {/* Page Header with Back Navigation */}
      <div className="bv-header">
        <div className="bv-header-left">
          <button
            type="button"
            className="bv-secondary-btn"
            onClick={() => navigate('/branches/list')}
          >
            <ArrowLeft size={14} />
            <span>Back to Branch List</span>
          </button>
          <h1 className="bv-title">
            {activeBranch ? activeBranch.name : 'Branch Details'}
          </h1>
          {activeBranch?.branchCode && (
            <span className="bv-count-pill">{activeBranch.branchCode}</span>
          )}
        </div>
      </div>

      {/* Full-Height Detail Card */}
      <div className="bv-card bv-bottom-card">
        {activeBranch ? (
          <>
            <div className="bv-card-head">
              <div>
                <h2 style={{ fontSize: '14px', fontWeight: 700, color: '#0f172a', margin: 0 }}>
                  {activeBranch.name}
                </h2>
                <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                  {activeBranch.state}, {activeBranch.country} • Scroll down for full branch details
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={handleScrollToggle}
                  className="bv-secondary-btn"
                  title={isAtBottom ? 'Scroll back to top' : 'Scroll down through details'}
                >
                  {isAtBottom ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                  <span>{isAtBottom ? 'Back to Top' : 'Scroll Down'}</span>
                </button>
                <button type="button" onClick={openEditModal} className="bv-primary-btn">
                  <Edit3 size={13} />
                  <span>Edit Branch</span>
                </button>
              </div>
            </div>

            {/* Section Quick-Jump Navigation */}
            <div className="bv-detail-nav">
              <button
                type="button"
                className="bv-jump-pill"
                onClick={() => scrollDetailToSection(overviewSectionRef)}
              >
                1. Branch Info
              </button>
              <button
                type="button"
                className="bv-jump-pill"
                onClick={() => scrollDetailToSection(bankSectionRef)}
              >
                2. Bank Account
              </button>
              <button
                type="button"
                className="bv-jump-pill"
                onClick={() => scrollDetailToSection(upiSectionRef)}
              >
                3. UPI &amp; QR
              </button>
            </div>

            <div
              ref={detailScrollRef}
              onScroll={handleDetailScroll}
              className="bv-scroll-body bv-detail-scroll"
            >
              {/* 1. Core & Location Information Grid */}
              <div ref={overviewSectionRef} className="bv-form-div-1">
                <h3 className="bv-section-kicker">1. BRANCH &amp; LOCATION DETAILS</h3>
                <div className="bv-grid-4">
                  <div className="bv-field-box">
                    <div className="bv-field-label">Country</div>
                    <div className="bv-field-val">{activeBranch.country}</div>
                  </div>
                  <div className="bv-field-box">
                    <div className="bv-field-label">{viewFieldMeta.stateLabel}</div>
                    <div className="bv-field-val">{activeBranch.state}</div>
                  </div>
                  <div className="bv-field-box">
                    <div className="bv-field-label">{viewFieldMeta.pincodeLabel}</div>
                    <div className="bv-field-val">{activeBranch.pincode || '-'}</div>
                  </div>
                  <div className="bv-field-box">
                    <div className="bv-field-label">Branch Name</div>
                    <div className="bv-field-val">{activeBranch.name}</div>
                  </div>

                  <div className="bv-field-box bv-span-2">
                    <div className="bv-field-label">Location / Address</div>
                    <div className="bv-field-val">{activeBranch.address}</div>
                  </div>
                  <div className="bv-field-box">
                    <div className="bv-field-label">Contact Number</div>
                    <div className="bv-field-val">{activeBranch.contactNumber || '-'}</div>
                  </div>
                  <div className="bv-field-box">
                    <div className="bv-field-label">{viewFieldMeta.taxLabel}</div>
                    <div className="bv-field-val">{activeBranch.taxNumber || '-'}</div>
                  </div>
                </div>
              </div>

              {/* 2. Bank Account Details Strip (5-column grid) */}
              <div ref={bankSectionRef} className="bv-bank-strip">
                <h3 className="bv-section-kicker">2. BANK ACCOUNT DETAILS</h3>
                <div className="bv-grid-5">
                  <div>
                    <div className="bv-field-label">Bank Name</div>
                    <div className="bv-field-val">{activeBranch.bankDetails?.bankName || '-'}</div>
                  </div>
                  <div>
                    <div className="bv-field-label">Account Holder Name</div>
                    <div className="bv-field-val">{activeBranch.bankDetails?.accountHolderName || '-'}</div>
                  </div>
                  <div>
                    <div className="bv-field-label">Account Number</div>
                    <div className="bv-field-val">{activeBranch.bankDetails?.accountNumber || '-'}</div>
                  </div>
                  <div>
                    <div className="bv-field-label">{viewFieldMeta.ifscLabel}</div>
                    <div className="bv-field-val">{activeBranch.bankDetails?.ifscCode || '-'}</div>
                  </div>
                  <div>
                    <div className="bv-field-label">Bank Branch Name</div>
                    <div className="bv-field-val">{activeBranch.bankDetails?.bankBranch || '-'}</div>
                  </div>
                </div>
              </div>

              {/* 3. UPI & QR Details Strip */}
              <div ref={upiSectionRef} className="bv-bank-strip">
                <h3 className="bv-section-kicker" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <QrCode size={13} color="#2563eb" />
                  <span>3. UPI &amp; QR DETAILS</span>
                </h3>
                <div className="bv-grid-3" style={{ alignItems: 'center' }}>
                  <div>
                    <div className="bv-field-label">UPI ID</div>
                    <div className="bv-field-val">{activeBranch.upiDetails?.upiId || '-'}</div>
                  </div>
                  <div>
                    <div className="bv-field-label">UPI Number</div>
                    <div className="bv-field-val">{activeBranch.upiDetails?.upiNumber || '-'}</div>
                  </div>
                  <div>
                    <div className="bv-field-label">UPI QR Code</div>
                    {activeBranch.upiDetails?.upiQr ? (
                      <img
                        src={activeBranch.upiDetails.upiQr}
                        alt={`${activeBranch.name} UPI QR`}
                        className="bv-qr-large"
                      />
                    ) : (
                      <div style={{ fontSize: '12px', color: '#64748b' }}>No QR uploaded</div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>
            <div style={{ fontSize: '14px', fontWeight: 600, color: '#0f172a', marginBottom: '8px' }}>
              Branch not found
            </div>
            <p style={{ fontSize: '12.5px', marginBottom: '16px' }}>
              The selected branch record could not be located.
            </p>
            <button
              type="button"
              className="bv-primary-btn"
              onClick={() => navigate('/branches/list')}
            >
              <ArrowLeft size={13} />
              <span>Return to Branch List</span>
            </button>
          </div>
        )}
      </div>

      {/* Edit Branch Modal */}
      {editing && form && (
        <div className="bv-modal-backdrop" onClick={() => setEditing(false)}>
          <div className="bv-modal" onClick={(e) => e.stopPropagation()}>
            <div className="bv-modal-head">
              <h2 className="bv-card-title">Edit Branch — {activeBranch?.name}</h2>
              <button type="button" className="bv-modal-close" onClick={() => setEditing(false)}>
                <X size={15} />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', flex: 1, minHeight: 0 }}>
              <div className="bv-scroll-body">
                <div className="bv-form-div-1">
                  <h3 className="bv-section-kicker">1. Branch &amp; Location Details</h3>
                  <div className="bv-grid-4">
                    <div>
                      <label className="pos-label">Country *</label>
                      <select
                        className="pos-select"
                        value={form.country}
                        onChange={(e) => handleEditCountryChange(e.target.value)}
                      >
                        {COUNTRIES.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="pos-label">{editFieldMeta.stateLabel} *</label>
                      <select
                        className="pos-select"
                        value={form.state}
                        onChange={(e) => setForm((p) => ({ ...p, state: e.target.value }))}
                      >
                        {editStateOptions.map((st) => (
                          <option key={st} value={st}>{st}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <div className="bv-label-row">
                        <label className="pos-label" style={{ marginBottom: 0 }}>{editFieldMeta.pincodeLabel} *</label>
                        {pincodeStatus && (
                          <span className={pincodeStatus === 'Auto-filled' ? 'bv-status-auto' : 'bv-status-fetch'}>
                            {pincodeStatus}
                          </span>
                        )}
                      </div>
                      <input
                        className="pos-input"
                        required
                        maxLength={editFieldMeta.pincodeMaxLength}
                        value={form.pincode}
                        onChange={(e) => handleEditPincodeChange(e.target.value)}
                        placeholder={editFieldMeta.pincodePlaceholder}
                      />
                    </div>
                    <div>
                      <label className="pos-label">Branch Name *</label>
                      <input
                        className="pos-input"
                        required
                        value={form.name}
                        onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                      />
                    </div>

                    <div className="bv-span-2">
                      <label className="pos-label">Location / Address *</label>
                      <input
                        className="pos-input"
                        required
                        value={form.address}
                        onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                      />
                    </div>
                    <div>
                      <label className="pos-label">Contact Number *</label>
                      <input
                        className="pos-input"
                        required
                        value={form.contactNumber}
                        onChange={(e) => setForm((p) => ({ ...p, contactNumber: e.target.value }))}
                      />
                    </div>
                    <div>
                      <label className="pos-label">{editFieldMeta.taxLabel} *</label>
                      <input
                        className="pos-input"
                        required
                        value={form.taxNumber}
                        onChange={(e) => setForm((p) => ({ ...p, taxNumber: e.target.value.toUpperCase() }))}
                      />
                    </div>
                  </div>
                </div>

                <div className="bv-form-div-2">
                  <h3 className="bv-section-kicker">2. Bank Account Details</h3>
                  <div className="bv-grid-3">
                    <div>
                      <label className="pos-label">Bank Name *</label>
                      <input
                        className="pos-input"
                        required
                        value={form.bankDetails.bankName}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            bankDetails: { ...p.bankDetails, bankName: e.target.value },
                          }))
                        }
                      />
                    </div>
                    <div>
                      <label className="pos-label">Account Holder Name *</label>
                      <input
                        className="pos-input"
                        required
                        value={form.bankDetails.accountHolderName}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            bankDetails: { ...p.bankDetails, accountHolderName: e.target.value },
                          }))
                        }
                      />
                    </div>
                    <div>
                      <label className="pos-label">Account Number *</label>
                      <input
                        className="pos-input"
                        required
                        value={form.bankDetails.accountNumber}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            bankDetails: { ...p.bankDetails, accountNumber: e.target.value },
                          }))
                        }
                      />
                    </div>
                    <div>
                      <label className="pos-label">{editFieldMeta.ifscLabel} *</label>
                      <input
                        className="pos-input"
                        required
                        value={form.bankDetails.ifscCode}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            bankDetails: { ...p.bankDetails, ifscCode: e.target.value.toUpperCase() },
                          }))
                        }
                      />
                    </div>
                    <div>
                      <label className="pos-label">Bank Branch Name</label>
                      <input
                        className="pos-input"
                        value={form.bankDetails.bankBranch}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            bankDetails: { ...p.bankDetails, bankBranch: e.target.value },
                          }))
                        }
                      />
                    </div>
                  </div>

                  <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '12px', marginTop: '4px' }}>
                    <h4 className="bv-section-kicker" style={{ marginBottom: '10px' }}>UPI &amp; QR Details</h4>
                    <div className="bv-grid-3">
                      <div>
                        <label className="pos-label">UPI ID</label>
                        <input
                          className="pos-input"
                          value={form.upiDetails.upiId}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              upiDetails: { ...p.upiDetails, upiId: e.target.value },
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label className="pos-label">UPI Number</label>
                        <input
                          className="pos-input"
                          value={form.upiDetails.upiNumber}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              upiDetails: { ...p.upiDetails, upiNumber: e.target.value },
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label className="pos-label">Upload UPI QR</label>
                        <div className="bv-upi-box">
                          {form.upiDetails.upiQr ? (
                            <img src={form.upiDetails.upiQr} alt="UPI QR" className="bv-qr-preview" />
                          ) : (
                            <div className="bv-qr-placeholder">
                              <QrCode size={16} />
                            </div>
                          )}
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                            <label className="bv-secondary-btn" style={{ padding: '5px 10px' }}>
                              <Upload size={13} color="#2563eb" />
                              <span>{form.upiDetails.upiQr ? 'Change QR' : 'Upload QR'}</span>
                              <input
                                type="file"
                                accept="image/*"
                                style={{ display: 'none' }}
                                onChange={handleEditUpiQrUpload}
                              />
                            </label>
                            {form.upiDetails.upiQr && (
                              <button
                                type="button"
                                className="bv-remove-link"
                                onClick={() =>
                                  setForm((p) => ({
                                    ...p,
                                    upiDetails: { ...p.upiDetails, upiQr: '' },
                                  }))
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
                </div>
              </div>

              <div className="bv-form-footer">
                <button type="button" className="bv-secondary-btn" onClick={() => setEditing(false)}>
                  Cancel
                </button>
                <button type="submit" className="bv-primary-btn">
                  Save Branch Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
