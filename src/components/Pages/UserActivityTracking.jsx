import React, { useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Eye,
  Download,
  Pencil,
  X,
  FileText,
} from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import DocumentUploadSection from '../common/DocumentUploadSection';

const CATEGORIES = [
  'All Categories',
  'Identity Proof',
  'Appointment Letters',
  'Educational Certificates',
  'Address Proof',
  'Offer Letters',
];

export default function UserDocument() {
  const { userDocuments: documents, addUserDocument, updateUserDocumentRecord } = useErp();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');

  const [viewingDoc, setViewingDoc] = useState(null);
  const [editingDoc, setEditingDoc] = useState(null);
  const [editDocType, setEditDocType] = useState('');
  const [editPendingFile, setEditPendingFile] = useState(null);
  const [editDocsList, setEditDocsList] = useState([]);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [toast, setToast] = useState('');

  const [uploadForm, setUploadForm] = useState({
    employeeName: '',
    branch: 'Main Store',
    employeeId: 'EMP-1005',
    documentName: '',
    category: 'Identity Proof',
    uploadedBy: 'Safwan',
  });

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const categoryOptions = useMemo(() => {
    const extra = documents
      .map((d) => d.category)
      .filter((c) => c && !CATEGORIES.includes(c));
    return [...CATEGORIES, ...new Set(extra)];
  }, [documents]);

  const filteredDocs = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return documents.filter((doc) => {
      const matchesCategory =
        selectedCategory === 'All Categories' || doc.category === selectedCategory;
      const matchesQuery =
        !q ||
        doc.employeeName.toLowerCase().includes(q) ||
        doc.employeeId.toLowerCase().includes(q) ||
        doc.documentName.toLowerCase().includes(q) ||
        doc.branch.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [documents, searchTerm, selectedCategory]);

  const handleDownload = (doc) => {
    if (doc.dataUrl) {
      const a = document.createElement('a');
      a.href = doc.dataUrl;
      a.download = doc.documentName;
      a.click();
      showToast(`Downloaded ${doc.documentName}`);
      return;
    }
    const content = `SkyeByte ERP - KYC Vault Record\nEmployee: ${doc.employeeName} (${doc.employeeId})\nDocument: ${doc.documentName}\nCategory: ${doc.category}\nUploaded: ${doc.uploadedDate} by ${doc.uploadedBy}`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = doc.documentName.replace(/\.pdf$/i, '') + '.txt';
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Downloaded ${doc.documentName}`);
  };

  const openEditModal = (doc) => {
    setEditingDoc(doc);
    setEditDocType(doc.category || '');
    setEditPendingFile(null);
    setEditDocsList([
      {
        id: doc.id,
        type: doc.category || 'General Document',
        name: doc.documentName,
        size: doc.size || 0,
        mimeType: doc.mimeType || '',
        dataUrl: doc.dataUrl || '',
      },
    ]);
  };

  const closeEditModal = () => {
    setEditingDoc(null);
    setEditDocType('');
    setEditPendingFile(null);
    setEditDocsList([]);
  };

  const handleEditAddDocument = () => {
    if (!editPendingFile) return;
    const typeLabel = editDocType.trim() || editingDoc?.category || 'General Document';
    setEditDocsList((prev) => [
      ...prev,
      {
        id: `DOC-${Date.now()}-${prev.length + 1}`,
        type: typeLabel,
        ...editPendingFile,
      },
    ]);
    setEditPendingFile(null);
  };

  const handleEditRemoveDocument = (id) => {
    setEditDocsList((prev) => prev.filter((item) => item.id !== id));
  };

  const handleEditSubmit = (e) => {
    e.preventDefault();
    if (!editingDoc) return;

    const typeLabel = editDocType.trim() || editingDoc.category || 'General Document';

    // If user picked a replacement file without clicking "+ Add Document" when only the original row is staged,
    // treat it as replacing the edited document directly.
    if (
      editPendingFile &&
      editDocsList.length === 1 &&
      editDocsList[0].id === editingDoc.id
    ) {
      updateUserDocumentRecord(editingDoc.id, {
        documentName: editPendingFile.name,
        category: typeLabel,
        size: editPendingFile.size || 0,
        mimeType: editPendingFile.mimeType || '',
        dataUrl: editPendingFile.dataUrl || '',
      });
      showToast(`Updated "${editPendingFile.name}"`);
      closeEditModal();
      return;
    }

    const finalDocs = editPendingFile
      ? [
          ...editDocsList,
          {
            id: `DOC-${Date.now()}-${editDocsList.length + 1}`,
            type: typeLabel,
            ...editPendingFile,
          },
        ]
      : editDocsList;

    if (finalDocs.length === 0) return;

    const [primary, ...extra] = finalDocs;
    const primaryCategory =
      finalDocs.length === 1 && primary.id === editingDoc.id
        ? typeLabel
        : primary.type || typeLabel;

    updateUserDocumentRecord(
      editingDoc.id,
      {
        documentName: primary.name,
        category: primaryCategory,
        size: primary.size || 0,
        mimeType: primary.mimeType || '',
        dataUrl: primary.dataUrl || '',
      },
      extra
    );
    showToast(
      extra.length > 0
        ? `Updated "${primary.name}" and added ${extra.length} document${extra.length > 1 ? 's' : ''}`
        : `Updated "${primary.name}"`
    );
    closeEditModal();
  };

  const handleUploadSubmit = (e) => {
    e.preventDefault();
    if (!uploadForm.employeeName.trim() || !uploadForm.documentName.trim()) return;
    const newEntry = {
      id: `DOC-${Date.now().toString().slice(-4)}`,
      employeeName: uploadForm.employeeName.trim(),
      branch: 'Main Store',
      employeeId: uploadForm.employeeId.trim() || 'EMP-1005',
      documentName: uploadForm.documentName.trim().endsWith('.pdf')
        ? uploadForm.documentName.trim()
        : `${uploadForm.documentName.trim()}.pdf`,
      category: uploadForm.category,
      uploadedDate: new Date().toISOString().slice(0, 10),
      uploadedBy: uploadForm.uploadedBy.trim() || 'Safwan',
    };
    addUserDocument(newEntry);
    setShowUploadModal(false);
    setUploadForm({
      employeeName: '',
      branch: 'Main Store',
      employeeId: 'EMP-1005',
      documentName: '',
      category: 'Identity Proof',
      uploadedBy: 'Safwan',
    });
    showToast(`Uploaded "${newEntry.documentName}"`);
  };

  return (
    <div className="ud-page">

      {/* Top Header Row */}
      <div className="ud-header">
        <h1 className="ud-title">Employee Documents &amp; KYC Vault</h1>

        <button
          type="button"
          className="ud-upload-top-btn"
          onClick={() => setShowUploadModal(true)}
        >
          <Plus size={15} />
          <span>Upload Document</span>
        </button>
      </div>

      {toast && <div className="ud-toast">{toast}</div>}

      {/* Main White Card */}
      <div className="ud-card">
        {/* Search & Category Filter Toolbar */}
        <div className="ud-toolbar">
          <div className="ud-search-box">
            <Search size={15} className="ud-search-icon" />
            <input
              type="text"
              className="ud-search-input"
              placeholder="Search employee or document"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="ud-filter-group">
            <label className="ud-filter-label" htmlFor="ud-cat-select">
              Category:
            </label>
            <select
              id="ud-cat-select"
              className="ud-cat-select"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              {categoryOptions.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Documents Table */}
        <div className="ud-table-wrap">
          <table className="ud-table">
            <thead>
              <tr>
                <th>EMPLOYEE</th>
                <th>EMPLOYEE ID</th>
                <th>DOCUMENT NAME</th>
                <th>CATEGORY</th>
                <th>UPLOADED DATE</th>
                <th>UPLOADED BY</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {filteredDocs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="ud-empty">
                    No matching employee documents found.
                  </td>
                </tr>
              ) : (
                filteredDocs.map((doc) => (
                  <tr key={doc.id}>
                    {/* Employee */}
                    <td>
                      <div className="ud-emp-name">{doc.employeeName}</div>
                    </td>

                    {/* Employee ID */}
                    <td className="ud-emp-id">{doc.employeeId}</td>

                    {/* Document Name */}
                    <td className="ud-doc-name">{doc.documentName}</td>

                    {/* Category Pill */}
                    <td>
                      <span className="ud-cat-pill">{doc.category}</span>
                    </td>

                    {/* Uploaded Date */}
                    <td className="ud-date">{doc.uploadedDate}</td>

                    {/* Uploaded By */}
                    <td className="ud-uploader">{doc.uploadedBy}</td>

                    {/* Actions */}
                    <td>
                      <div className="ud-actions">
                        <button
                          type="button"
                          className="ud-btn"
                          onClick={() => setViewingDoc(doc)}
                        >
                          <Eye size={13} />
                          <span>View</span>
                        </button>
                        <button
                          type="button"
                          className="ud-btn"
                          onClick={() => handleDownload(doc)}
                        >
                          <Download size={13} />
                          <span>Download</span>
                        </button>
                        <button
                          type="button"
                          className="ud-btn"
                          onClick={() => openEditModal(doc)}
                        >
                          <Pencil size={13} />
                          <span>Edit</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Document Preview Modal */}
      {viewingDoc && (
        <div className="ud-backdrop" onClick={() => setViewingDoc(null)}>
          <div className="ud-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ud-modal-head">
              <div className="ud-modal-title-row">
                <FileText size={17} className="ud-doc-icon" />
                <div>
                  <h3>{viewingDoc.documentName}</h3>
                  <span>
                    {viewingDoc.employeeName} ({viewingDoc.employeeId})
                  </span>
                </div>
              </div>
              <button
                type="button"
                className="ud-close-btn"
                onClick={() => setViewingDoc(null)}
              >
                <X size={17} />
              </button>
            </div>

            <div className="ud-preview-box">
              <div className="ud-preview-meta">
                <div>
                  <small>CATEGORY</small>
                  <strong>{viewingDoc.category}</strong>
                </div>
                <div>
                  <small>UPLOADED DATE</small>
                  <strong>{viewingDoc.uploadedDate}</strong>
                </div>
                <div>
                  <small>UPLOADED BY</small>
                  <strong>{viewingDoc.uploadedBy}</strong>
                </div>
              </div>
              <div className="ud-preview-sheet">
                {viewingDoc.dataUrl && viewingDoc.mimeType?.startsWith('image/') ? (
                  <img
                    src={viewingDoc.dataUrl}
                    alt={viewingDoc.documentName}
                    style={{ maxWidth: '100%', maxHeight: '260px', borderRadius: '8px', marginBottom: '8px' }}
                  />
                ) : (
                  <FileText size={32} color="#1d64b8" />
                )}
                <p>{viewingDoc.documentName}</p>
                <span>Verified KYC &amp; HR Vault Copy</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Document Modal (Create User Document Upload Section) */}
      {editingDoc && (
        <div className="ud-backdrop" onClick={closeEditModal}>
          <form
            className="ud-modal ud-modal-wide"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleEditSubmit}
          >
            <div className="ud-modal-head">
              <div>
                <h3>Edit Employee Document</h3>
                <span>
                  {editingDoc.employeeName} ({editingDoc.employeeId})
                </span>
              </div>
              <button
                type="button"
                className="ud-close-btn"
                onClick={closeEditModal}
              >
                <X size={17} />
              </button>
            </div>

            <div className="ud-form-body">
              <DocumentUploadSection
                idPrefix="ud-edit-doc"
                documentType={editDocType}
                onDocumentTypeChange={setEditDocType}
                pendingDocFile={editPendingFile}
                onSelectFile={setEditPendingFile}
                documents={editDocsList}
                onAddDocument={handleEditAddDocument}
                onRemoveDocument={handleEditRemoveDocument}
              />

              <div className="ud-form-foot">
                <button
                  type="button"
                  className="ud-btn"
                  onClick={closeEditModal}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="ud-upload-top-btn"
                  disabled={editDocsList.length === 0 && !editPendingFile}
                >
                  <span>Save Changes</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Upload Document Modal */}
      {showUploadModal && (
        <div className="ud-backdrop" onClick={() => setShowUploadModal(false)}>
          <form
            className="ud-modal"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleUploadSubmit}
          >
            <div className="ud-modal-head">
              <div>
                <h3>Upload Employee Document</h3>
                <span>Add a new KYC or HR record to the vault</span>
              </div>
              <button
                type="button"
                className="ud-close-btn"
                onClick={() => setShowUploadModal(false)}
              >
                <X size={17} />
              </button>
            </div>

            <div className="ud-form-body">
              <div className="ud-form-grid-2">
                <label className="ud-f-label">
                  Employee Name *
                  <input
                    type="text"
                    className="ud-f-input"
                    placeholder="e.g. Rahul Krishnan"
                    value={uploadForm.employeeName}
                    onChange={(e) =>
                      setUploadForm({ ...uploadForm, employeeName: e.target.value })
                    }
                    required
                  />
                </label>

                <label className="ud-f-label">
                  Employee ID *
                  <input
                    type="text"
                    className="ud-f-input"
                    placeholder="EMP-1005"
                    value={uploadForm.employeeId}
                    onChange={(e) =>
                      setUploadForm({ ...uploadForm, employeeId: e.target.value })
                    }
                    required
                  />
                </label>
              </div>

              <label className="ud-f-label">
                Category
                <select
                  className="ud-f-input"
                  value={uploadForm.category}
                  onChange={(e) =>
                    setUploadForm({ ...uploadForm, category: e.target.value })
                  }
                >
                  {CATEGORIES.filter((c) => c !== 'All Categories').map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>

              <label className="ud-f-label">
                Document File Name *
                <input
                  type="text"
                  className="ud-f-input"
                  placeholder="e.g. PAN Card - Arjun.pdf"
                  value={uploadForm.documentName}
                  onChange={(e) =>
                    setUploadForm({ ...uploadForm, documentName: e.target.value })
                  }
                  required
                />
              </label>

              <div className="ud-form-foot">
                <button
                  type="button"
                  className="ud-btn"
                  onClick={() => setShowUploadModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="ud-upload-top-btn">
                  <Plus size={14} />
                  <span>Save to Vault</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}