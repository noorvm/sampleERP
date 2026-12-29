import React, { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  Check,
  Copy,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Search,
  Trash2,
  Wrench,
  X,
} from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import './TechnicianInfo.css';

function parseServices(servicesText) {
  return String(servicesText || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

function TechnicianModal({ initialData, onSave, onClose }) {
  const isEditing = Boolean(initialData);
  const [form, setForm] = useState({
    name: initialData?.name || '',
    company: initialData?.company || '',
    phone: initialData?.phone || '',
    address: initialData?.address || '',
    services: initialData?.services || '',
  });
  const [error, setError] = useState('');

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.company.trim() || !form.services.trim()) {
      setError('Name, Company, and Services are all required.');
      return;
    }
    setError('');
    onSave({
      name: form.name.trim(),
      company: form.company.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
      services: form.services.trim(),
    });
    onClose();
  };

  return (
    <div className="tech-modal-backdrop" onClick={onClose}>
      <div
        className="tech-modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="tech-modal-heading"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="tech-modal-header">
          <div className="tech-modal-title-group">
            <div className="tech-modal-icon">
              <Wrench size={17} />
            </div>
            <div>
              <h2 id="tech-modal-heading" className="tech-modal-title">
                {isEditing ? 'Edit Technician' : 'Add Technician'}
              </h2>
              <p className="tech-modal-subtitle">
                Enter technician name, company, and services manually
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="tech-icon-btn"
            aria-label="Close dialog"
          >
            <X size={17} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="tech-modal-form">
          {error && <div className="tech-form-error">{error}</div>}

          <div>
            <label htmlFor="tech-name-input" className="pos-label">
              Technician Name *
            </label>
            <input
              id="tech-name-input"
              type="text"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              placeholder="Enter technician name"
              className="pos-input"
              autoFocus
            />
          </div>

          <div>
            <label htmlFor="tech-company-input" className="pos-label">
              Company *
            </label>
            <input
              id="tech-company-input"
              type="text"
              value={form.company}
              onChange={(e) => setForm((p) => ({ ...p, company: e.target.value }))}
              placeholder="Enter company name"
              className="pos-input"
            />
          </div>

          <div>
            <label htmlFor="tech-phone-input" className="pos-label">
              Phone Number
            </label>
            <input
              id="tech-phone-input"
              type="tel"
              value={form.phone}
              onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
              placeholder="e.g., +91 98470 12345"
              className="pos-input"
            />
          </div>

          <div>
            <label htmlFor="tech-address-input" className="pos-label">
              Address
            </label>
            <textarea
              id="tech-address-input"
              rows={2}
              value={form.address}
              onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
              placeholder="Service center / workshop address"
              className="pos-textarea"
            />
          </div>

          <div>
            <label htmlFor="tech-services-input" className="pos-label">
              Services *
            </label>
            <textarea
              id="tech-services-input"
              rows={3}
              value={form.services}
              onChange={(e) => setForm((p) => ({ ...p, services: e.target.value }))}
              placeholder="e.g., LED Panel Repair, Barcode Scanner Setup, Inverter Servicing"
              className="pos-textarea"
            />
            <div className="tech-field-hint">
              Separate multiple services with commas to make searching easier.
            </div>
          </div>

          <div className="tech-modal-footer">
            <button type="button" onClick={onClose} className="pos-btn pos-btn-outline">
              Cancel
            </button>
            <button type="submit" className="pos-btn pos-btn-primary">
              {isEditing ? 'Update Technician' : 'Save Technician'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function TechnicianInfo() {
  const { technicians, addTechnician, updateTechnician, deleteTechnician } = useErp();
  const [companyFilter, setCompanyFilter] = useState('All Companies');
  const [serviceFilter, setServiceFilter] = useState('All Services');
  const [serviceQuery, setServiceQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTech, setEditingTech] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  const handleCopyPhone = (id, phone) => {
    navigator.clipboard?.writeText(phone);
    setCopiedId(id);
    setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1500);
  };

  const techList = Array.isArray(technicians) ? technicians : [];

  const companies = useMemo(() => {
    const unique = new Set(techList.map((t) => t.company));
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [techList]);

  const servicesList = useMemo(() => {
    const uniqueMap = new Map();
    techList.forEach((tech) => {
      parseServices(tech.services).forEach((service) => {
        const key = service.toLowerCase();
        if (!uniqueMap.has(key)) {
          uniqueMap.set(key, service);
        }
      });
    });
    return Array.from(uniqueMap.values()).sort((a, b) => a.localeCompare(b));
  }, [techList]);

  // Reset filters if the selected option no longer exists after deletion/edit
  useEffect(() => {
    if (companyFilter !== 'All Companies' && !companies.includes(companyFilter)) {
      setCompanyFilter('All Companies');
    }
  }, [companyFilter, companies]);

  useEffect(() => {
    if (serviceFilter !== 'All Services' && !servicesList.includes(serviceFilter)) {
      setServiceFilter('All Services');
    }
  }, [serviceFilter, servicesList]);

  const normalizedQuery = serviceQuery.trim().toLowerCase();
  const normalizedServiceFilter =
    serviceFilter !== 'All Services' ? serviceFilter.toLowerCase() : '';

  const { groupedCompanies, matchedCount } = useMemo(() => {
    const filtered = techList.filter((tech) => {
      if (companyFilter !== 'All Companies' && tech.company !== companyFilter) {
        return false;
      }
      if (normalizedServiceFilter) {
        const tags = parseServices(tech.services).map((s) => s.toLowerCase());
        if (!tags.includes(normalizedServiceFilter)) {
          return false;
        }
      }
      if (normalizedQuery) {
        const servicesText = String(tech.services || '').toLowerCase();
        if (!servicesText.includes(normalizedQuery)) {
          return false;
        }
      }
      return true;
    });

    const groups = new Map();
    filtered.forEach((tech) => {
      if (!groups.has(tech.company)) {
        groups.set(tech.company, {
          company: tech.company,
          items: [],
        });
      }
      groups.get(tech.company).items.push(tech);
    });

    return {
      groupedCompanies: Array.from(groups.values()),
      matchedCount: filtered.length,
    };
  }, [techList, companyFilter, normalizedServiceFilter, normalizedQuery]);

  const hasActiveFilter =
    companyFilter !== 'All Companies' ||
    serviceFilter !== 'All Services' ||
    Boolean(normalizedQuery);

  const openAddModal = () => {
    setEditingTech(null);
    setModalOpen(true);
  };

  const openEditModal = (tech) => {
    setEditingTech(tech);
    setModalOpen(true);
  };

  const handleSave = (payload) => {
    if (editingTech) {
      updateTechnician(editingTech.id, payload);
    } else {
      addTechnician(payload);
    }
  };

  const clearFilters = () => {
    setCompanyFilter('All Companies');
    setServiceFilter('All Services');
    setServiceQuery('');
  };

  return (
    <div className="tech-page">
      {/* Compact Header Row */}
      <div className="tech-header">
        <div className="tech-header-title-row">
          <h1 className="tech-title">Technician Info</h1>
          <span className="pos-badge badge-slate">
            {techList.length} {techList.length === 1 ? 'Entry' : 'Entries'}
          </span>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="pos-btn pos-btn-primary tech-add-btn"
        >
          <Plus size={15} />
          Add Technician
        </button>
      </div>

      {/* Compact Filter Bar */}
      <div className="tech-filter-bar">
        <select
          value={companyFilter}
          onChange={(e) => setCompanyFilter(e.target.value)}
          className="pos-select tech-filter-control"
          aria-label="Filter by company"
        >
          <option value="All Companies">All Companies</option>
          {companies.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          value={serviceFilter}
          onChange={(e) => setServiceFilter(e.target.value)}
          className="pos-select tech-filter-control"
          aria-label="Filter by service"
        >
          <option value="All Services">All Services</option>
          {servicesList.map((service) => (
            <option key={service} value={service}>
              {service}
            </option>
          ))}
        </select>

        <div className="tech-search-wrap">
          <Search size={14} className="tech-search-icon" />
          <input
            type="text"
            value={serviceQuery}
            onChange={(e) => setServiceQuery(e.target.value)}
            placeholder="Search by services..."
            className="pos-input tech-filter-control tech-search-input"
            aria-label="Search technicians by services"
          />
          {serviceQuery && (
            <button
              type="button"
              className="tech-search-clear"
              onClick={() => setServiceQuery('')}
              aria-label="Clear search"
            >
              <X size={13} />
            </button>
          )}
        </div>
      </div>

      {/* Active filter summary */}
      {hasActiveFilter && techList.length > 0 && (
        <div className="tech-filter-info">
          <span>
            Showing <strong>{matchedCount}</strong> of <strong>{techList.length}</strong>{' '}
            {techList.length === 1 ? 'technician' : 'technicians'}
            {serviceFilter !== 'All Services' ? ` for "${serviceFilter}"` : ''}
            {normalizedQuery ? ` matching service "${serviceQuery.trim()}"` : ''}
            {companyFilter !== 'All Companies' ? ` in ${companyFilter}` : ''}
          </span>
          <button type="button" onClick={clearFilters} className="tech-clear-link">
            Clear filters
          </button>
        </div>
      )}

      {/* Scrollable Company-Grouped Cards Container */}
      <div className="tech-scroll-area">
        {techList.length === 0 ? (
          <div className="pos-card tech-empty-card">
            <div className="tech-empty-icon">
              <Wrench size={22} />
            </div>
            <h2 className="tech-empty-title">No technicians added yet</h2>
            <p className="tech-empty-text">
              Add technicians manually with their name, company, and services to quickly find them later.
            </p>
            <button
              type="button"
              onClick={openAddModal}
              className="pos-btn pos-btn-primary"
              style={{ marginTop: 6 }}
            >
              <Plus size={15} />
              Add Technician
            </button>
          </div>
        ) : groupedCompanies.length === 0 ? (
          <div className="pos-card tech-empty-card">
            <div className="tech-empty-icon">
              <Search size={20} />
            </div>
            <h2 className="tech-empty-title">No matching technicians</h2>
            <p className="tech-empty-text">
              No technicians matched your filter
              {serviceFilter !== 'All Services' ? ` for "${serviceFilter}"` : ''}
              {serviceQuery.trim() ? ` "${serviceQuery.trim()}"` : ''}
              {companyFilter !== 'All Companies' ? ` in ${companyFilter}` : ''}.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="pos-btn pos-btn-outline"
              style={{ marginTop: 6 }}
            >
              Clear Filters
            </button>
          </div>
        ) : (
          groupedCompanies.map((group) => (
            <div key={group.company} className="pos-card tech-company-card">
              {/* Company Card Header */}
              <div className="tech-company-header">
                <div className="tech-company-meta">
                  <div className="tech-company-icon">
                    <Building2 size={16} />
                  </div>
                  <h2 className="tech-company-name">{group.company}</h2>
                </div>
                <span className="pos-badge badge-slate">
                  {group.items.length}{' '}
                  {group.items.length === 1 ? 'Technician' : 'Technicians'}
                </span>
              </div>

              {/* Technician Entries inside Company Card */}
              <div className="tech-cards-grid">
                {group.items.map((tech) => {
                  const serviceTags = parseServices(tech.services);
                  return (
                    <div key={tech.id} className="tech-entry-card">
                      <div className="tech-entry-top">
                        <div>
                          <div className="tech-entry-name">{tech.name}</div>
                          <div className="tech-entry-company-line">{tech.company}</div>
                        </div>
                        <div className="tech-entry-actions">
                          <button
                            type="button"
                            className="tech-icon-btn"
                            onClick={() => openEditModal(tech)}
                            title="Edit technician"
                            aria-label={`Edit ${tech.name}`}
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            className="tech-icon-btn is-danger"
                            onClick={() => setDeleteTarget(tech)}
                            title="Delete technician"
                            aria-label={`Delete ${tech.name}`}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>

                      <div className="tech-services-block">
                        <div className="tech-services-label">
                          <Wrench size={12} />
                          Services
                        </div>
                        <div className="tech-services-tags">
                          {(serviceTags.length > 0 ? serviceTags : [tech.services]).map(
                            (service, idx) => {
                              const lowerService = service.toLowerCase();
                              const isMatch =
                                (Boolean(normalizedServiceFilter) &&
                                  lowerService === normalizedServiceFilter) ||
                                (Boolean(normalizedQuery) &&
                                  lowerService.includes(normalizedQuery));
                              return (
                                <span
                                  key={`${tech.id}-srv-${idx}`}
                                  className={`tech-service-tag ${isMatch ? 'is-match' : ''}`}
                                >
                                  {service}
                                </span>
                              );
                            }
                          )}
                        </div>
                      </div>

                      {tech.address && (
                        <div className="tech-address-row">
                          <MapPin size={14} className="tech-address-icon" />
                          <span>{tech.address}</span>
                        </div>
                      )}

                      {tech.phone && (
                        <div className="tech-phone-row">
                          <span className="tech-phone-number tabular-nums">
                            {tech.phone}
                          </span>
                          <div className="tech-phone-actions">
                            <button
                              type="button"
                              onClick={() => handleCopyPhone(tech.id, tech.phone)}
                              className="pos-btn pos-btn-outline pos-btn-sm"
                            >
                              {copiedId === tech.id ? (
                                <>
                                  <Check size={13} className="tech-copied-icon" />
                                  Copied
                                </>
                              ) : (
                                <>
                                  <Copy size={13} />
                                  Copy
                                </>
                              )}
                            </button>
                            <a
                              href={`tel:${tech.phone.replace(/\s+/g, '')}`}
                              className="pos-btn pos-btn-primary pos-btn-sm tech-call-link"
                            >
                              <Phone size={13} />
                              Call
                            </a>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <TechnicianModal
          initialData={editingTech}
          onSave={handleSave}
          onClose={() => {
            setModalOpen(false);
            setEditingTech(null);
          }}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="tech-modal-backdrop" onClick={() => setDeleteTarget(null)}>
          <div
            className="tech-modal-card"
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="tech-modal-header">
              <h2 className="tech-modal-title">Remove Technician</h2>
              <button
                type="button"
                className="tech-icon-btn"
                onClick={() => setDeleteTarget(null)}
                aria-label="Close dialog"
              >
                <X size={17} />
              </button>
            </div>
            <p className="tech-delete-body">
              Are you sure you want to remove <strong>{deleteTarget.name}</strong> from{' '}
              <strong>{deleteTarget.company}</strong>?
            </p>
            <div className="tech-modal-footer">
              <button
                type="button"
                className="pos-btn pos-btn-outline"
                onClick={() => setDeleteTarget(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="pos-btn pos-btn-danger"
                onClick={() => {
                  deleteTechnician(deleteTarget.id);
                  setDeleteTarget(null);
                }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
