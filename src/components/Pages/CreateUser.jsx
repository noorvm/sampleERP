import React, { useRef, useState } from 'react';
import { UserPlus, Camera } from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import DocumentUploadSection from '../common/DocumentUploadSection';
import PermissionsSection from '../common/PermissionsSection';
import { getDefaultPermissionsForRole } from '../../data/permissionsData';

const ROLES = ['Staff', 'Accountant', 'HR'];
const SALARY_TYPES = ['Monthly Wage', 'Daily Wage'];

const getTodayFormatted = () => {
  const d = new Date();
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
};

export default function CreateUser() {
  const { createUserAccount, branches } = useErp();
  const storeName = branches?.[0]?.name || 'Main Store';
  const fileInputRef = useRef(null);
  const [role, setRole] = useState('Staff');
  const [permissions, setPermissions] = useState(() =>
    getDefaultPermissionsForRole('Staff')
  );
  const [permissionsCustomized, setPermissionsCustomized] = useState(false);
  const [photoPreview, setPhotoPreview] = useState('');
  const [documentType, setDocumentType] = useState('');
  const [pendingDocFile, setPendingDocFile] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [toast, setToast] = useState('');

  const [form, setForm] = useState({
    userId: '105',
    fullName: '',
    email: '',
    phone: '',
    branch: storeName,
    salaryType: 'Monthly Wage',
    salaryAmount: '',
    joiningDate: getTodayFormatted(),
  });

  // Compute initials for avatar circle ("NU" default or first letters of Full Name)
  const initials = form.fullName.trim()
    ? form.fullName
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0].toUpperCase())
        .join('')
    : 'NU';

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPhotoPreview(String(reader.result || ''));
    reader.readAsDataURL(file);
  };

  const handleAddDocument = () => {
    if (!pendingDocFile) return;
    const typeLabel = documentType.trim() || 'General Document';
    setDocuments((prev) => [
      ...prev,
      {
        id: `DOC-${Date.now()}-${prev.length + 1}`,
        type: typeLabel,
        ...pendingDocFile,
      },
    ]);
    setDocumentType('');
    setPendingDocFile(null);
  };

  const handleRemoveDocument = (id) => {
    setDocuments((prev) => prev.filter((doc) => doc.id !== id));
  };

  const handleCreateSubmit = (e) => {
    e.preventDefault();
    const attachedDocs = pendingDocFile
      ? [
          ...documents,
          {
            id: `DOC-${Date.now()}-${documents.length + 1}`,
            type: documentType.trim() || 'General Document',
            ...pendingDocFile,
          },
        ]
      : documents;

    const created = createUserAccount(
      { ...form, role, photoPreview, permissions },
      attachedDocs
    );
    const docsNote =
      attachedDocs.length > 0
        ? ` • ${attachedDocs.length} Document${attachedDocs.length > 1 ? 's' : ''} saved to KYC Vault`
        : '';
    setToast(`Created: ${created.id} • ${created.name} (${created.role})${docsNote}`);
    setTimeout(() => setToast(''), 3500);

    const numericId = Number(form.userId);
    setForm((prev) => ({
      ...prev,
      userId: Number.isFinite(numericId) && numericId > 0 ? String(numericId + 1) : '',
      fullName: '',
      email: '',
      phone: '',
      salaryAmount: '',
    }));
    setPhotoPreview('');
    setPermissions(getDefaultPermissionsForRole(role));
    setPermissionsCustomized(false);
    setDocumentType('');
    setPendingDocFile(null);
    setDocuments([]);
  };

  const isMonthly = form.salaryType === 'Monthly Wage';

  return (
    <div className="cu-wrapper">
      {toast && <div className="cu-toast">{toast}</div>}

      <form className="cu-card" onSubmit={handleCreateSubmit}>
        {/* Card Header: Title Left + Select Role Right */}
        <div className="cu-header">
          <div className="cu-title-group">
            <UserPlus size={18} className="cu-title-icon" />
            <h2 className="cu-title">Create Employee</h2>
          </div>

          <div className="cu-role-box">
            <label className="cu-role-label" htmlFor="cu-role-select">
              Select Role:
            </label>
            <select
              id="cu-role-select"
              className="cu-role-select"
              value={role}
              onChange={(e) => {
                const nextRole = e.target.value;
                setRole(nextRole);
                if (!permissionsCustomized) {
                  setPermissions(getDefaultPermissionsForRole(nextRole));
                }
              }}
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
        </div>

        <hr className="cu-divider" />

        {/* User Photo Upload Banner */}
        <div className="cu-photo-box">
          <div className="cu-avatar">
            {photoPreview ? (
              <img src={photoPreview} alt="User avatar" className="cu-avatar-img" />
            ) : (
              <span>{initials}</span>
            )}
          </div>

          <div className="cu-photo-actions">
            <span className="cu-photo-title">User Photo Upload</span>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="cu-hidden-input"
              onChange={handlePhotoUpload}
            />
            <button
              type="button"
              className="cu-upload-btn"
              onClick={() => fileInputRef.current?.click()}
            >
              <Camera size={14} />
              <span>Upload Photo</span>
            </button>
          </div>
        </div>

        {/* Row 1: User ID, Full Name, Email Address, Phone Number */}
        <div className="cu-grid-4">
          <div className="cu-field">
            <label className="cu-label">User ID *</label>
            <div className="cu-prefix-group">
              <span className="cu-prefix">EMP-</span>
              <input
                type="text"
                className="cu-prefix-input"
                placeholder="105"
                value={form.userId}
                onChange={(e) => setForm({ ...form, userId: e.target.value })}
              />
            </div>
          </div>

          <div className="cu-field">
            <label className="cu-label">Full Name *</label>
            <input
              type="text"
              className="cu-input"
              placeholder="e.g. Arjun Das"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            />
          </div>

          <div className="cu-field">
            <label className="cu-label">Email Address *</label>
            <input
              type="email"
              className="cu-input"
              placeholder="user@skyebyte.in"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>

          <div className="cu-field">
            <label className="cu-label">Phone Number *</label>
            <input
              type="text"
              className="cu-input"
              placeholder="+91 98470 00000"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>
        </div>

        {/* Row 2: Salary Type, Monthly/Daily Salary, Date of Joining */}
        <div className="cu-grid-4" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
          <div className="cu-field">
            <label className="cu-label">Salary Type *</label>
            <select
              className="cu-input"
              value={form.salaryType}
              onChange={(e) => setForm({ ...form, salaryType: e.target.value })}
            >
              {SALARY_TYPES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="cu-field">
            <label className="cu-label">
              {isMonthly ? 'Monthly Salary (₹) *' : 'Daily Salary (₹) *'}
            </label>
            <div className="cu-suffix-group">
              <input
                type="number"
                className="cu-suffix-input"
                placeholder={isMonthly ? 'e.g. 18000' : 'e.g. 750'}
                value={form.salaryAmount}
                onChange={(e) => setForm({ ...form, salaryAmount: e.target.value })}
              />
              <span className="cu-suffix">{isMonthly ? '/ month' : '/ day'}</span>
            </div>
          </div>

          <div className="cu-field">
            <label className="cu-label">Date of Joining</label>
            <input
              type="text"
              className="cu-input cu-date-readonly"
              value={form.joiningDate}
              onChange={(e) => setForm({ ...form, joiningDate: e.target.value })}
            />
          </div>
        </div>

        {/* Document Upload & Document Type Section */}
        <DocumentUploadSection
          idPrefix="cu-doc"
          documentType={documentType}
          onDocumentTypeChange={setDocumentType}
          pendingDocFile={pendingDocFile}
          onSelectFile={setPendingDocFile}
          documents={documents}
          onAddDocument={handleAddDocument}
          onRemoveDocument={handleRemoveDocument}
        />

        {/* Module & Section Permissions (Admin Controlled) */}
        <PermissionsSection
          role={role}
          permissions={permissions}
          onChange={(nextPerms) => {
            setPermissions(nextPerms);
            setPermissionsCustomized(true);
          }}
        />

        {/* Footer Submit Button */}
        <div className="cu-footer">
          <button type="submit" className="cu-submit-btn">
            <UserPlus size={15} />
            <span>+ Create {role}</span>
          </button>
        </div>
      </form>
    </div>
  );
}