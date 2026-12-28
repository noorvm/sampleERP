import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, QrCode, Upload } from 'lucide-react';
import {
  COUNTRIES,
  COUNTRY_STATES_MAP,
  getCountryFieldMeta,
  getDefaultStateForCountry,
  lookupLocationByPincode,
  resolveLocationByPincode,
} from '../data/branchData';
import { useErp } from '../context/ErpContext';
import './branchViews.css';

export default function AddBranchView() {
  const navigate = useNavigate();
  const erp = useErp();
  const addBranch = erp?.addBranch || (() => ({ id: '' }));

  const [country, setCountry] = useState('India');
  const [stateName, setStateName] = useState(() => getDefaultStateForCountry('India'));
  const [pincode, setPincode] = useState('');
  const [pincodeStatus, setPincodeStatus] = useState('');
  const [branchName, setBranchName] = useState('');
  const [address, setAddress] = useState('');
  const [contactNumber, setContactNumber] = useState('');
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

  useEffect(() => {
    return () => {
      lookupAbortRef.current?.abort();
    };
  }, []);

  const stateOptions = COUNTRY_STATES_MAP[country] || [];
  const fieldMeta = getCountryFieldMeta(country);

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
      const remoteMatch = await lookupLocationByPincode(country, cleanValue, controller.signal);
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

  const handleReset = () => {
    lookupAbortRef.current?.abort();
    setCountry('India');
    setStateName(getDefaultStateForCountry('India'));
    setPincode('');
    setPincodeStatus('');
    setBranchName('');
    setAddress('');
    setContactNumber('');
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

  const handleUpiQrUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setUpiQr(String(reader.result || ''));
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (
      !branchName.trim() ||
      !stateName.trim() ||
      !pincode.trim() ||
      !address.trim() ||
      !contactNumber.trim() ||
      !taxNumber.trim() ||
      !bankName.trim() ||
      !accountHolderName.trim() ||
      !accountNumber.trim() ||
      !ifscCode.trim()
    ) {
      return;
    }

    const cityGuess = branchName.replace(/\s*branch\s*$/i, '').trim() || stateName;
    const created = addBranch({
      country,
      state: stateName,
      pincode: pincode.trim(),
      name: branchName.trim(),
      city: cityGuess,
      address: address.trim(),
      contactNumber: contactNumber.trim(),
      taxNumber: taxNumber.trim().toUpperCase(),
      bankDetails: {
        bankName: bankName.trim(),
        accountHolderName: accountHolderName.trim(),
        accountNumber: accountNumber.trim(),
        ifscCode: ifscCode.trim().toUpperCase(),
        bankBranch: bankBranch.trim(),
      },
      upiDetails: {
        upiId: upiId.trim(),
        upiNumber: upiNumber.trim(),
        upiQr,
      },
    });

    navigate('/branches/list', { state: { selectedBranchId: created.id } });
  };

  return (
    <div className="bv-viewport">
      {/* Compact Page Header */}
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
          <h1 className="bv-title">Add Branch</h1>
          <span className="bv-subtitle">
            Create a new branch location and link settlement bank details
          </span>
        </div>
      </div>

      {/* Fixed-Viewport 2-Div Form Card */}
      <form
        onSubmit={handleSubmit}
        className="bv-card bv-bottom-card"
      >
        <div className="bv-scroll-body">
          {/* Div 1: Branch & Location Details */}
          <div className="bv-form-div-1">
            <h2 className="bv-section-kicker">1. Branch &amp; Location Details</h2>

            {/* Row 1 */}
            <div className="bv-grid-4">
              <div>
                <label className="pos-label">Country *</label>
                <select
                  required
                  className="pos-select"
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

              <div>
                <label className="pos-label">{fieldMeta.stateLabel} *</label>
                <select
                  required
                  className="pos-select"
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

              <div>
                <div className="bv-label-row">
                  <label className="pos-label" style={{ marginBottom: 0 }}>
                    {fieldMeta.pincodeLabel} *
                  </label>
                  {pincodeStatus && (
                    <span
                      className={
                        pincodeStatus === 'Auto-filled'
                          ? 'bv-status-auto'
                          : 'bv-status-fetch'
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
                  placeholder={fieldMeta.pincodePlaceholder}
                  className="pos-input"
                />
              </div>

              <div>
                <label className="pos-label">Branch Name *</label>
                <input
                  type="text"
                  required
                  value={branchName}
                  onChange={(e) => setBranchName(e.target.value)}
                  placeholder="e.g. Thrissur Branch"
                  className="pos-input"
                />
              </div>
            </div>

            {/* Row 2 */}
            <div className="bv-grid-4">
              <div className="bv-span-2">
                <label className="pos-label">Location / Address *</label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Auto-filled from pincode or enter street, city, state"
                  className="pos-input"
                />
              </div>

              <div>
                <label className="pos-label">Contact Number *</label>
                <input
                  type="text"
                  required
                  value={contactNumber}
                  onChange={(e) => setContactNumber(e.target.value)}
                  placeholder="e.g. +91 487 242 5500"
                  className="pos-input"
                />
              </div>

              <div>
                <label className="pos-label">{fieldMeta.taxLabel} *</label>
                <input
                  type="text"
                  required
                  value={taxNumber}
                  onChange={(e) => setTaxNumber(e.target.value.toUpperCase())}
                  placeholder={fieldMeta.taxPlaceholder}
                  className="pos-input"
                />
              </div>
            </div>
          </div>

          {/* Div 2: Bank Account Details */}
          <div className="bv-form-div-2">
            <h2 className="bv-section-kicker">2. Bank Account Details</h2>

            <div className="bv-grid-5">
              <div>
                <label className="pos-label">Bank Name *</label>
                <input
                  type="text"
                  required
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  placeholder="e.g. HDFC Bank"
                  className="pos-input"
                />
              </div>

              <div>
                <label className="pos-label">Account Holder Name *</label>
                <input
                  type="text"
                  required
                  value={accountHolderName}
                  onChange={(e) => setAccountHolderName(e.target.value)}
                  placeholder="e.g. SKYOBYTE RETAIL PVT LTD"
                  className="pos-input"
                />
              </div>

              <div>
                <label className="pos-label">Account Number *</label>
                <input
                  type="text"
                  required
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  placeholder="e.g. 50200048192834"
                  className="pos-input"
                />
              </div>

              <div>
                <label className="pos-label">{fieldMeta.ifscLabel} *</label>
                <input
                  type="text"
                  required
                  value={ifscCode}
                  onChange={(e) => setIfscCode(e.target.value.toUpperCase())}
                  placeholder="e.g. HDFC0001234"
                  className="pos-input"
                />
              </div>

              <div>
                <label className="pos-label">Bank Branch Name</label>
                <input
                  type="text"
                  value={bankBranch}
                  onChange={(e) => setBankBranch(e.target.value)}
                  placeholder="e.g. MG Road Branch, Kochi"
                  className="pos-input"
                />
              </div>
            </div>

            {/* UPI ID, UPI Number & Upload UPI QR */}
            <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '14px', marginTop: '4px' }}>
              <h3 className="bv-section-kicker" style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <QrCode size={13} color="#2563eb" />
                <span>UPI &amp; QR Details</span>
              </h3>

              <div className="bv-grid-3">
                <div>
                  <label className="pos-label">UPI ID</label>
                  <input
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="e.g. skyebyte.thrissur@okicici"
                    className="pos-input"
                  />
                </div>

                <div>
                  <label className="pos-label">UPI Number</label>
                  <input
                    type="text"
                    value={upiNumber}
                    onChange={(e) => setUpiNumber(e.target.value)}
                    placeholder="e.g. +91 98470 00000"
                    className="pos-input"
                  />
                </div>

                <div>
                  <label className="pos-label">Upload UPI QR</label>
                  <div className="bv-upi-box">
                    {upiQr ? (
                      <img src={upiQr} alt="UPI QR Preview" className="bv-qr-preview" />
                    ) : (
                      <div className="bv-qr-placeholder">
                        <QrCode size={16} />
                      </div>
                    )}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <label className="bv-secondary-btn" style={{ padding: '5px 10px' }}>
                        <Upload size={13} color="#2563eb" />
                        <span>{upiQr ? 'Change QR' : 'Upload QR'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          style={{ display: 'none' }}
                          onChange={handleUpiQrUpload}
                        />
                      </label>
                      {upiQr && (
                        <button type="button" onClick={() => setUpiQr('')} className="bv-remove-link">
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

        {/* Pinned Form Footer */}
        <div className="bv-form-footer">
          <button type="button" onClick={handleReset} className="bv-secondary-btn">
            Reset
          </button>
          <button type="submit" className="bv-primary-btn">
            <Plus size={14} />
            <span>Create Branch</span>
          </button>
        </div>
      </form>
    </div>
  );
}
