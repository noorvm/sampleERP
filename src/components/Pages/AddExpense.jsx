import React, { useRef, useState } from 'react';
import { FileText, RotateCcw, Send, Upload, X } from 'lucide-react';

const EXPENSE_CATEGORIES = [
  'Office Expenses',
  'Salary Expenses',
  'Transport Expenses',
  'Rent & Electricity',
  'Maintenance Expenses',
];

const PAYMENT_MODES = ['Cash', 'UPI', 'Card', 'Bank Transfer'];

const getTodayISO = () => new Date().toISOString().slice(0, 10);

const createInitialForm = () => ({
  title: '',
  category: 'Office Expenses',
  amount: '',
  date: getTodayISO(),
  paymentMode: 'Cash',
  transactionId: '',
  notes: '',
});

export default function AddExpense() {
  const fileInputRef = useRef(null);
  const [toast, setToast] = useState('');
  const [files, setFiles] = useState([]);
  const [form, setForm] = useState(createInitialForm);

  const handleFilesSelected = (e) => {
    const picked = Array.from(e.target.files || []);
    if (picked.length === 0) return;
    setFiles((prev) => [...prev, ...picked]);
    e.target.value = '';
  };

  const removeFile = (idx) => {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleReset = () => {
    setForm(createInitialForm());
    setFiles([]);
  };

  const handleDemoSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.amount) return;
    setToast(
      `Demo Expense Request Sent: "${form.title}" (${form.category}) — ₹${Number(
        form.amount
      ).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`
    );
    handleReset();
    setTimeout(() => setToast(''), 3500);
  };

  return (
    <div className="ae-page">
      {toast && <div className="ae-toast">{toast}</div>}

      <form className="ae-card" onSubmit={handleDemoSubmit}>
        {/* Pinned Card Header */}
        <div className="ae-header">
          <h2 className="ae-title">Add Expense</h2>
          <p className="ae-subtitle">
            Expenses submitted here are sent as a request to the Accountant for acceptance.
          </p>
        </div>

        {/* Fixed-Fit Form Body */}
        <div className="ae-body">
          {/* Row 1: Expense Title, Category, Amount (₹) */}
          <div className="ae-grid-3">
            <div className="ae-field">
              <label className="ae-label">Expense Title *</label>
              <input
                type="text"
                className="ae-input"
                placeholder="e.g., Delivery fuel / Counter supplies"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />
            </div>

            <div className="ae-field">
              <label className="ae-label">Category</label>
              <select
                className="ae-input"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {EXPENSE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="ae-field">
              <label className="ae-label">Amount (₹) *</label>
              <input
                type="number"
                step="0.01"
                min="0"
                className="ae-input"
                placeholder="0.00"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                required
              />
            </div>
          </div>

          {/* Row 2: Date, Payment Mode, Transaction ID */}
          <div className="ae-grid-3">
            <div className="ae-field">
              <label className="ae-label">Date *</label>
              <input
                type="date"
                className="ae-input"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                required
              />
            </div>

            <div className="ae-field">
              <label className="ae-label">Payment Mode</label>
              <select
                className="ae-input"
                value={form.paymentMode}
                onChange={(e) => setForm({ ...form, paymentMode: e.target.value })}
              >
                {PAYMENT_MODES.map((mode) => (
                  <option key={mode} value={mode}>
                    {mode}
                  </option>
                ))}
              </select>
            </div>

            <div className="ae-field">
              <label className="ae-label">Transaction ID</label>
              <input
                type="text"
                className="ae-input"
                placeholder="e.g., UPI / Card / Bank Transaction ID"
                value={form.transactionId}
                onChange={(e) => setForm({ ...form, transactionId: e.target.value })}
              />
            </div>
          </div>

          {/* Row 3: Notes / Purpose & Upload Files side-by-side */}
          <div className="ae-grid-2 ae-bottom-split">
            <div className="ae-field">
              <label className="ae-label">Notes / Purpose</label>
              <textarea
                rows={4}
                className="ae-textarea"
                placeholder="Add details for the Accountant..."
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </div>

            <div className="ae-field">
              <label className="ae-label">Upload Files (Bills / Receipts)</label>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*,.pdf"
                style={{ display: 'none' }}
                onChange={handleFilesSelected}
              />
              <div
                className="ae-dropzone"
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
                }}
              >
                <Upload size={18} className="ae-upload-icon" />
                <span className="ae-drop-text">
                  Images, PDF, or receipts (multiple files allowed)
                </span>
              </div>

              {files.length > 0 && (
                <div className="ae-file-list">
                  {files.map((file, idx) => (
                    <span key={`${file.name}-${idx}`} className="ae-file-chip">
                      <FileText size={13} />
                      <span>{file.name}</span>
                      <button
                        type="button"
                        className="ae-file-remove"
                        onClick={() => removeFile(idx)}
                        aria-label="Remove file"
                      >
                        <X size={13} />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Pinned Card Footer */}
        <div className="ae-footer">
          <button type="button" className="ae-reset-btn" onClick={handleReset}>
            <RotateCcw size={14} />
            <span>Reset</span>
          </button>
          <button type="submit" className="ae-submit-btn">
            <Send size={14} />
            <span>Submit Expense Request</span>
          </button>
        </div>
      </form>
    </div>
  );
}
