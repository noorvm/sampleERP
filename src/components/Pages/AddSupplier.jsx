import React, { useState } from 'react';
import { RotateCcw, UserPlus } from 'lucide-react';

const INITIAL_FORM = {
  vendorName: '',
  contactPerson: '',
  phone: '',
  email: '',
  gstin: '',
  openingBalance: '0',
  city: '',
  address: '',
  state: 'Kerala',
  notes: '',
};

export default function AddSupplier() {
  const [toast, setToast] = useState('');
  const [form, setForm] = useState(INITIAL_FORM);

  const handleReset = () => {
    setForm(INITIAL_FORM);
  };

  const handleDemoSubmit = (e) => {
    e.preventDefault();
    if (!form.vendorName.trim() || !form.phone.trim()) return;
    setToast(`Demo Saved: ${form.vendorName} (${form.city || 'Kerala'}) added to Vendor list.`);
    setForm(INITIAL_FORM);
    setTimeout(() => setToast(''), 3500);
  };

  return (
    <div className="as-page">
      {toast && <div className="as-toast">{toast}</div>}

      <form className="as-card" onSubmit={handleDemoSubmit}>
        {/* Card Header */}
        <div className="as-header">
          <div>
            <h2 className="as-title">Add New Vendor</h2>
            <p className="as-subtitle">
              Vendors added here appear in the Vendor dropdown when creating or restocking products.
            </p>
          </div>
        </div>

        {/* Form Fields */}
        <div className="as-body">
          {/* Row 1: Vendor Name, Contact Person, Phone */}
          <div className="as-grid-3">
            <div className="as-field">
              <label className="as-label">Vendor / Supplier Name *</label>
              <input
                type="text"
                className="as-input"
                placeholder="e.g. Malabar Tech Distributors"
                value={form.vendorName}
                onChange={(e) => setForm({ ...form, vendorName: e.target.value })}
                required
              />
            </div>

            <div className="as-field">
              <label className="as-label">Contact Person</label>
              <input
                type="text"
                className="as-input"
                placeholder="Full name"
                value={form.contactPerson}
                onChange={(e) => setForm({ ...form, contactPerson: e.target.value })}
              />
            </div>

            <div className="as-field">
              <label className="as-label">Phone / Mobile *</label>
              <input
                type="text"
                className="as-input"
                placeholder="+91 98470 00000"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                required
              />
            </div>
          </div>

          {/* Row 2: Email, GSTIN, Opening Balance */}
          <div className="as-grid-3">
            <div className="as-field">
              <label className="as-label">Email</label>
              <input
                type="email"
                className="as-input"
                placeholder="accounts@vendor.in"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>

            <div className="as-field">
              <label className="as-label">GSTIN</label>
              <input
                type="text"
                className="as-input as-uppercase"
                placeholder="32AAACM4512D1ZP"
                maxLength={15}
                value={form.gstin}
                onChange={(e) => setForm({ ...form, gstin: e.target.value.toUpperCase() })}
              />
            </div>

            <div className="as-field">
              <label className="as-label">Opening Balance (₹)</label>
              <input
                type="number"
                step="0.01"
                className="as-input"
                value={form.openingBalance}
                onChange={(e) => setForm({ ...form, openingBalance: e.target.value })}
              />
            </div>
          </div>

          {/* Row 3: Address, City, State */}
          <div className="as-grid-3">
            <div className="as-field">
              <label className="as-label">Address (Street / Building)</label>
              <input
                type="text"
                className="as-input"
                placeholder="Street / Building"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
            </div>

            <div className="as-field">
              <label className="as-label">City</label>
              <input
                type="text"
                className="as-input"
                placeholder="Kozhikode"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
              />
            </div>

            <div className="as-field">
              <label className="as-label">State</label>
              <input
                type="text"
                className="as-input"
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
              />
            </div>
          </div>

          {/* Row 4: Notes */}
          <div className="as-field">
            <label className="as-label">Notes</label>
            <textarea
              rows={3}
              className="as-textarea"
              placeholder="Supply category or bank details note..."
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </div>
        </div>

        {/* Pinned Form Footer */}
        <div className="as-footer">
          <button type="button" className="as-reset-btn" onClick={handleReset}>
            <RotateCcw size={14} />
            <span>Reset</span>
          </button>
          <button type="submit" className="as-submit-btn">
            <UserPlus size={15} />
            <span>Save Vendor</span>
          </button>
        </div>
      </form>
    </div>
  );
}
