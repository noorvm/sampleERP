import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Download,
  ExternalLink,
  Eye,
  FileText,
  Paperclip,
  Plus,
  Wallet,
  X,
} from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import './ExpenseReports.css';

function formatFileSize(bytes) {
  const num = Number(bytes || 0);
  if (!num) return '';
  if (num < 1024) return `${num} B`;
  if (num < 1024 * 1024) return `${(num / 1024).toFixed(1)} KB`;
  return `${(num / (1024 * 1024)).toFixed(1)} MB`;
}

function isImageFile(file) {
  const mime = String(file?.mimeType || file?.type || '').toLowerCase();
  if (mime.startsWith('image/')) return true;
  const name = String(file?.name || '').toLowerCase();
  return /\.(png|jpe?g|gif|webp|bmp|svg)$/.test(name);
}

function isPdfFile(file) {
  const mime = String(file?.mimeType || file?.type || '').toLowerCase();
  if (mime === 'application/pdf') return true;
  const name = String(file?.name || '').toLowerCase();
  return name.endsWith('.pdf');
}

function getExpenseFiles(expense) {
  if (!expense) return [];
  if (Array.isArray(expense.files) && expense.files.length > 0) {
    return expense.files;
  }
  if (Array.isArray(expense.attachments) && expense.attachments.length > 0) {
    return expense.attachments;
  }
  if (expense.file) {
    return [expense.file];
  }
  return [];
}

function openFileInNewTab(file) {
  const dataUrl = file?.dataUrl;
  if (!dataUrl) return;
  if (!dataUrl.startsWith('data:')) {
    window.open(dataUrl, '_blank', 'noopener,noreferrer');
    return;
  }
  try {
    const [meta, base64] = dataUrl.split(',');
    const mimeMatch = meta.match(/data:([^;]+)/);
    const mime = mimeMatch ? mimeMatch[1] : file.mimeType || 'application/octet-stream';
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    const blobUrl = URL.createObjectURL(new Blob([bytes], { type: mime }));
    window.open(blobUrl, '_blank', 'noopener,noreferrer');
    setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
  } catch {
    window.open(dataUrl, '_blank', 'noopener,noreferrer');
  }
}

export default function ExpenseReports() {
  const navigate = useNavigate();
  const location = useLocation();
  const { expenses, filterByBranch } = useErp();

  const [viewingExpense, setViewingExpense] = useState(null);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (location.state?.notice) {
      setNotice(location.state.notice);
      navigate(location.pathname, { replace: true, state: {} });
      const timer = setTimeout(() => setNotice(''), 4000);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [location.pathname, location.state, navigate]);

  useEffect(() => {
    if (!viewingExpense) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setViewingExpense(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [viewingExpense]);

  const rows = useMemo(
    () => (typeof filterByBranch === 'function' ? filterByBranch(expenses) : expenses),
    [expenses, filterByBranch]
  );

  const viewingFiles = useMemo(
    () => getExpenseFiles(viewingExpense),
    [viewingExpense]
  );

  return (
    <>
      <SimplePage
        moduleName="Expenses"
        title="Expense Reports"
        subtitle="Audit trail of operating, facility, and payroll expenses"
        exportName="expense-report.csv"
        headerActions={
          <button
            type="button"
            className="pd-add-btn"
            onClick={() => navigate('/expenses/add')}
          >
            <Plus size={15} />
            <span>Add Expense</span>
          </button>
        }
        topSection={
          notice ? (
            <div className="er-notice" role="status">
              <span>{notice}</span>
              <button
                type="button"
                className="er-notice-close"
                onClick={() => setNotice('')}
                aria-label="Dismiss notice"
              >
                <X size={14} />
              </button>
            </div>
          ) : null
        }
        kpis={[
          { label: 'Total Expense Vouchers', value: rows.length, icon: Wallet },
          {
            label: 'Total Amount',
            value: formatINR(rows.reduce((s, r) => s + Number(r.amount || 0), 0)),
          },
        ]}
        columns={[
          { key: 'id', label: 'ID' },
          { key: 'date', label: 'Date' },
          { key: 'title', label: 'Description' },
          { key: 'category', label: 'Category' },
          {
            key: 'amount',
            label: 'Amount',
            numeric: true,
            render: (r) => formatINR(r.amount),
          },
          {
            key: 'action',
            label: 'Action',
            exportValue: () => '',
            render: (r) => (
              <button
                type="button"
                className="er-view-btn"
                onClick={() => setViewingExpense(r)}
              >
                <Eye size={14} />
                <span>View</span>
              </button>
            ),
          },
        ]}
        rows={rows}
      />

      {/* Expense Details & Uploaded File Preview Modal */}
      {viewingExpense && (
        <div
          className="er-backdrop"
          onClick={() => setViewingExpense(null)}
        >
          <div
            className="er-modal"
            role="dialog"
            aria-modal="true"
            aria-label={`Expense details ${viewingExpense.id}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="er-modal-head">
              <div className="er-modal-title-group">
                <div className="er-modal-icon">
                  <Wallet size={18} />
                </div>
                <div>
                  <div className="er-modal-title-row">
                    <h3>{viewingExpense.title}</h3>
                    <span className="er-id-badge">{viewingExpense.id}</span>
                  </div>
                  <p className="er-modal-sub">{viewingExpense.category}</p>
                </div>
              </div>
              <button
                type="button"
                className="er-close-btn"
                onClick={() => setViewingExpense(null)}
                aria-label="Close expense details"
              >
                <X size={17} />
              </button>
            </div>

            <div className="er-modal-body">
              <div className="er-detail-grid">
                <div className="er-detail-cell">
                  <small>Amount</small>
                  <strong className="er-amount tabular-nums">
                    {formatINR(viewingExpense.amount)}
                  </strong>
                </div>
                <div className="er-detail-cell">
                  <small>Date</small>
                  <strong>{viewingExpense.date || '—'}</strong>
                </div>
                <div className="er-detail-cell">
                  <small>Category</small>
                  <strong>{viewingExpense.category || '—'}</strong>
                </div>
                <div className="er-detail-cell">
                  <small>Payment Mode</small>
                  <strong>{viewingExpense.paymentMode || '—'}</strong>
                </div>
                <div className="er-detail-cell">
                  <small>Reference / Transaction ID</small>
                  <strong>{viewingExpense.reference || '—'}</strong>
                </div>
                <div className="er-detail-cell">
                  <small>Submitted By</small>
                  <strong>{viewingExpense.submittedBy || '—'}</strong>
                </div>
              </div>

              {viewingExpense.notes && (
                <div className="er-notes-box">
                  <div className="er-section-label">Notes / Purpose</div>
                  <p>{viewingExpense.notes}</p>
                </div>
              )}

              <div className="er-files-section">
                <div className="er-files-header">
                  <div className="er-section-label">
                    <Paperclip size={13} />
                    <span>Uploaded Files / Receipts</span>
                  </div>
                  <span className="er-file-count">
                    {viewingFiles.length}{' '}
                    {viewingFiles.length === 1 ? 'file' : 'files'}
                  </span>
                </div>

                {viewingFiles.length === 0 ? (
                  <div className="er-files-empty">
                    <FileText size={26} />
                    <p>No receipt or file uploaded for this expense.</p>
                    <span>
                      Upload bills or receipts when adding an expense to preview them here.
                    </span>
                  </div>
                ) : (
                  <div className="er-files-list">
                    {viewingFiles.map((file, idx) => {
                      const canPreviewImg = Boolean(file.dataUrl) && isImageFile(file);
                      const canPreviewPdf = Boolean(file.dataUrl) && isPdfFile(file);
                      const fileSize = formatFileSize(file.size);

                      return (
                        <div key={file.id || `${file.name}-${idx}`} className="er-file-card">
                          <div className="er-file-card-head">
                            <div className="er-file-meta">
                              <FileText size={15} className="er-file-icon" />
                              <div>
                                <div className="er-file-name">{file.name}</div>
                                {fileSize && (
                                  <div className="er-file-size">{fileSize}</div>
                                )}
                              </div>
                            </div>

                            {file.dataUrl && (
                              <div className="er-file-actions">
                                <button
                                  type="button"
                                  className="er-file-action-btn"
                                  onClick={() => openFileInNewTab(file)}
                                >
                                  <ExternalLink size={13} />
                                  <span>Open</span>
                                </button>
                                <a
                                  href={file.dataUrl}
                                  download={file.name}
                                  className="er-file-action-btn"
                                >
                                  <Download size={13} />
                                  <span>Download</span>
                                </a>
                              </div>
                            )}
                          </div>

                          <div className="er-file-preview-area">
                            {canPreviewImg ? (
                              <img
                                src={file.dataUrl}
                                alt={file.name}
                                className="er-preview-img"
                              />
                            ) : canPreviewPdf ? (
                              <iframe
                                src={file.dataUrl}
                                title={file.name}
                                className="er-preview-pdf"
                              />
                            ) : (
                              <div className="er-preview-fallback">
                                <FileText size={28} />
                                <span>
                                  {file.dataUrl
                                    ? 'Preview unavailable for this file type. Use Download to view.'
                                    : 'File preview data is not available.'}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            <div className="er-modal-foot">
              <button
                type="button"
                className="er-btn-secondary"
                onClick={() => setViewingExpense(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
