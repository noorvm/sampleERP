import React, { useRef } from 'react';
import { FileText, Upload, Plus, X } from 'lucide-react';

export const DOC_TYPE_SUGGESTIONS = [
  'Aadhaar Card',
  'SSLC Certificate',
  'Passport',
  'Plus Two / HSC Certificate',
  'Degree / Diploma Certificate',
  'PAN Card',
  'Driving License',
  'Voter ID',
  'Experience Certificate',
  'Offer / Appointment Letter',
  'Bank Passbook',
  'Address Proof',
];

export function formatFileSize(bytes) {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Shared Document Upload section used in Create User and KYC Vault Edit modal.
 */
export default function DocumentUploadSection({
  documentType,
  onDocumentTypeChange,
  pendingDocFile,
  onSelectFile,
  documents = [],
  onAddDocument,
  onRemoveDocument,
  title = 'Document Upload',
  hint = 'Specify document type (e.g. Aadhaar, SSLC Certificate, Passport) and upload file',
  idPrefix = 'cu-doc',
}) {
  const docInputRef = useRef(null);
  const inputId = `${idPrefix}-type`;
  const listId = `${idPrefix}-type-list`;

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      onSelectFile?.({
        name: file.name,
        size: file.size,
        mimeType: file.type,
        dataUrl: String(reader.result || ''),
      });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="cu-doc-box">
      <div className="cu-doc-head">
        <div className="cu-doc-title-row">
          <FileText size={16} className="cu-title-icon" />
          <span className="cu-photo-title">{title}</span>
        </div>
        <span className="cu-doc-hint">{hint}</span>
      </div>

      <div className="cu-doc-controls">
        <div className="cu-field">
          <label className="cu-label" htmlFor={inputId}>
            Document Type
          </label>
          <input
            id={inputId}
            type="text"
            list={listId}
            className="cu-input"
            placeholder="e.g. Aadhaar, SSLC Certificate, Passport"
            value={documentType}
            onChange={(e) => onDocumentTypeChange?.(e.target.value)}
          />
          <datalist id={listId}>
            {DOC_TYPE_SUGGESTIONS.map((item) => (
              <option key={item} value={item} />
            ))}
          </datalist>
        </div>

        <div className="cu-field">
          <label className="cu-label">Upload Document</label>
          <div className="cu-doc-upload-row">
            <input
              ref={docInputRef}
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,.doc,.docx,image/*,application/pdf"
              className="cu-hidden-input"
              onChange={handleFileChange}
            />
            <button
              type="button"
              className="cu-upload-btn"
              onClick={() => docInputRef.current?.click()}
            >
              <Upload size={14} />
              <span>{pendingDocFile ? 'Change File' : 'Choose Document'}</span>
            </button>
            <span className="cu-doc-filename">
              {pendingDocFile
                ? `${pendingDocFile.name}${pendingDocFile.size ? ` (${formatFileSize(pendingDocFile.size)})` : ''}`
                : 'PDF, JPG, PNG, DOC supported'}
            </span>
          </div>
        </div>

        <div className="cu-doc-add-wrap">
          <button
            type="button"
            className="cu-doc-add-btn"
            onClick={onAddDocument}
            disabled={!pendingDocFile}
          >
            <Plus size={14} />
            <span>Add Document</span>
          </button>
        </div>
      </div>

      {documents.length > 0 && (
        <div className="cu-doc-list">
          {documents.map((doc) => (
            <div key={doc.id} className="cu-doc-item">
              <div className="cu-doc-item-info">
                <span className="cu-doc-type-badge">{doc.type}</span>
                <span className="cu-doc-item-name">{doc.name}</span>
                {doc.size > 0 && (
                  <span className="cu-doc-item-size">{formatFileSize(doc.size)}</span>
                )}
              </div>
              <button
                type="button"
                className="cu-doc-remove-btn"
                onClick={() => onRemoveDocument?.(doc.id)}
                aria-label={`Remove ${doc.name}`}
              >
                <X size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
