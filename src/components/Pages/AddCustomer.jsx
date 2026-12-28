import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, RotateCcw, UserPlus } from 'lucide-react';
import { useErp } from '../../context/ErpContext';

export default function AddCustomer() {
  const navigate = useNavigate();
  const { branches, addCustomer } = useErp();

  const defaultBranch = branches[0]?.id || 'br-main';

  const getInitialForm = () => ({
    name: '',
    contactPerson: '',
    phone: '',
    email: '',
    gstin: '',
    openingBalance: '0',
    address: '',
    city: '',
    state: 'Kerala',
    customerType: 'B2B',
    branchId: defaultBranch,
    notes: '',
  });

  const [toast, setToast] = useState('');
  const [form, setForm] = useState(getInitialForm);

  const handleReset = () => {
    setForm(getInitialForm());
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim()) return;
    const created = addCustomer({
      name: form.name.trim(),
      contactPerson: form.contactPerson.trim() || form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      gstin: form.gstin.trim().toUpperCase(),
      openingBalance: Number(form.openingBalance || 0),
      address: form.address.trim(),
      city: form.city.trim() || 'Kochi',
      state: form.state.trim() || 'Kerala',
      customerType: form.customerType,
      branchId: form.branchId,
      notes: form.notes.trim(),
    });
    setToast(
      `Saved: ${created.name} (${created.customerType} • ${created.city || created.state}) added to Customer list.`
    );
    setForm(getInitialForm());
    setTimeout(() => setToast(''), 3500);
  };

  return (
    <div className="as-page">
      {toast && <div className="as-toast">{toast}</div>}

      <form className="as-card" onSubmit={handleSubmit}>
        {/* Card Header */}
        <div className="as-header" style={{ flexWrap: 'wrap' }}>
          <div>
            <h2 className="as-title">Add New Customer</h2>
            <p className="as-subtitle">
              Customers added here appear in the Customer Directory and can be selected during sales billing.
            </p>
          </div>
          <button
            type="button"
            className="sl-back-btn"
            onClick={() => navigate('/customers/list')}
          >
            <ArrowLeft size={14} />
            <span>Back to Customers</span>
          </button>
        </div>

        {/* Form Fields */}
        <div className="as-body">
          {/* Row 1: Customer Name, Contact Person, Phone */}
          <div className="as-grid-3">
            <div className="as-field">
              <label className="as-label">Customer / Company Name *</label>
              <input
                type="text"
                className="as-input"
                placeholder="e.g. Kochi Digital Systems Pvt Ltd"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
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
                placeholder="accounts@customer.in"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>

            <div className="as-field">
              <label className="as-label">GSTIN (Optional)</label>
              <input
                type="text"
                className="as-input as-uppercase"
                placeholder="32AABCK4412K1Z5"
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
                placeholder="Kochi"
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

          {/* Row 4: Segment */}
          <div className="as-grid-2">
            <div className="as-field">
              <label className="as-label">Customer Segment</label>
              <select
                className="as-input"
                value={form.customerType}
                onChange={(e) => setForm({ ...form, customerType: e.target.value })}
              >
                <option value="B2B">B2B</option>
                <option value="B2C">B2C</option>
                <option value="B2G">B2G</option>
                <option value="D2C">D2C</option>
                <option value="C2B">C2B</option>
                <option value="C2C">C2C</option>
              </select>
            </div>
          </div>

          {/* Row 5: Notes */}
          <div className="as-field">
            <label className="as-label">Notes</label>
            <textarea
              rows={3}
              className="as-textarea"
              placeholder="Billing cycle, credit terms, or delivery instructions..."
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
            <span>Save Customer</span>
          </button>
        </div>
      </form>
    </div>
  );
}
