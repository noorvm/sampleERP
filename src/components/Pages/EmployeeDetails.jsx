import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Pencil,
  Search,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import PermissionsSection from '../common/PermissionsSection';
import {
  countEnabledPermissions,
  normalizePermissions,
} from '../../data/permissionsData';
import '../BranchListView.css';
import './EmployeeDetails.css';

const getInitials = (name) =>
  String(name || '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

const getRoleClass = (role) => {
  if (role === 'HR') return 'bl-role-pill is-hr';
  if (role === 'Accountant') return 'bl-role-pill is-acc';
  return 'bl-role-pill is-staff';
};

const fmtINR = (val) => `₹ ${Number(val || 0).toLocaleString('en-IN')}`;

export default function EmployeeDetails() {
  const {
    branches,
    userAccounts,
    updateUserAccountRecord,
    removeUserAccount,
  } = useErp();

  const storeName = branches?.[0]?.name || 'Main Store';

  const [searchQuery, setSearchQuery] = useState('');
  const [editingEmp, setEditingEmp] = useState(null);
  const [confirmRemoveEmp, setConfirmRemoveEmp] = useState(null);
  const [toast, setToast] = useState('');
  const toastTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(''), 3200);
  };

  const filteredEmployees = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return userAccounts.filter((emp) => {
      if (!q) return true;
      return (
        String(emp.name || '').toLowerCase().includes(q) ||
        String(emp.id || '').toLowerCase().includes(q) ||
        String(emp.role || '').toLowerCase().includes(q) ||
        String(emp.email || '').toLowerCase().includes(q) ||
        String(emp.phone || '').toLowerCase().includes(q)
      );
    });
  }, [userAccounts, searchQuery]);

  const stats = useMemo(() => {
    const totalPayroll = userAccounts.reduce(
      (sum, emp) => sum + Number(emp.salary || 0),
      0
    );
    const rolesCount = new Set(userAccounts.map((e) => e.role || 'Staff')).size;
    return {
      totalCount: userAccounts.length,
      totalPayroll,
      rolesCount,
    };
  }, [userAccounts]);

  const handleSaveEmployeeEdit = (e) => {
    e.preventDefault();
    if (!editingEmp || !editingEmp.name?.trim()) return;
    updateUserAccountRecord(editingEmp.id, {
      name: editingEmp.name.trim(),
      role: editingEmp.role,
      branch: storeName,
      email: editingEmp.email?.trim() || '',
      phone: editingEmp.phone?.trim() || '',
      salary: Number(editingEmp.salary || 0),
      joined: editingEmp.joined || '',
      permissions: normalizePermissions(editingEmp.permissions, editingEmp.role),
    });
    showToast(`Updated "${editingEmp.name.trim()}" details.`);
    setEditingEmp(null);
  };

  const handleConfirmRemoveEmployee = () => {
    if (!confirmRemoveEmp) return;
    const removedName = confirmRemoveEmp.name;
    removeUserAccount(confirmRemoveEmp.id);
    showToast(`Removed "${removedName}" from ${storeName}.`);
    setConfirmRemoveEmp(null);
  };

  return (
    <div className="bl-page">
      {toast && <div className="bl-toast">{toast}</div>}

      {/* Page Header */}
      <div className="bl-detail-head">
        <div className="bl-detail-head-left">
          <h1 className="bl-branch-title">Employee Details</h1>
          <span className="bl-loc-pill">{storeName}</span>
        </div>

        <div className="ed-search-wrap">
          <Search size={14} className="ed-search-icon" />
          <input
            type="text"
            className="bl-m-input ed-search-input"
            placeholder="Search name, ID, role, contact..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* KPI Summary Strip */}
      <div className="ed-overview-kpis">
        <div className="ed-overview-card">
          <span className="ed-overview-label">Total Employees</span>
          <span className="ed-overview-value tabular-nums">
            {stats.totalCount}
          </span>
        </div>
        <div className="ed-overview-card">
          <span className="ed-overview-label">Monthly Payroll</span>
          <span className="ed-overview-value tabular-nums">
            {fmtINR(stats.totalPayroll)}
          </span>
        </div>
        <div className="ed-overview-card">
          <span className="ed-overview-label">Roles Active</span>
          <span className="ed-overview-value tabular-nums">
            {stats.rolesCount}
          </span>
        </div>
      </div>

      {/* Main Card: Employees List */}
      <div className="bl-card bl-fixed-card">
        <div className="bl-card-topbar">
          <div className="bl-card-title-group">
            <Users size={16} className="bl-blue-icon" />
            <h2 className="bl-card-title">Store Employees</h2>
          </div>
          <span className="bl-assigned-pill">
            {filteredEmployees.length} Employees
          </span>
        </div>

        <div className="bl-scroll-area">
          <div className="ed-table-wrap">
            <table className="bl-table ed-table">
              <colgroup>
                <col style={{ width: '18%' }} />
                <col style={{ width: '10%' }} />
                <col style={{ width: '10%' }} />
                <col style={{ width: '19%' }} />
                <col style={{ width: '10%' }} />
                <col style={{ width: '9%' }} />
                <col style={{ width: '10%' }} />
                <col style={{ width: '14%' }} />
              </colgroup>
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>User ID</th>
                  <th>Role</th>
                  <th>Email &amp; Phone</th>
                  <th>Salary</th>
                  <th>Joined</th>
                  <th>Access</th>
                  <th className="bl-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredEmployees.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="bl-empty-row">
                      {searchQuery.trim()
                        ? 'No employees match your search.'
                        : 'No employees are currently added.'}
                    </td>
                  </tr>
                ) : (
                  filteredEmployees.map((emp) => {
                    const permStats = countEnabledPermissions(
                      normalizePermissions(emp.permissions, emp.role)
                    );
                    const openEditModal = () =>
                      setEditingEmp({
                        ...emp,
                        permissions: normalizePermissions(emp.permissions, emp.role),
                      });
                    return (
                    <tr key={emp.id}>
                      <td>
                        <div className="ed-emp-cell">
                          <div
                            className="bl-avatar"
                            style={{ backgroundColor: emp.avatarBg || '#1d4ed8' }}
                          >
                            {getInitials(emp.name)}
                          </div>
                          <span className="ed-emp-name">{emp.name}</span>
                        </div>
                      </td>
                      <td className="bl-mono">{emp.id}</td>
                      <td>
                        <span className={getRoleClass(emp.role)}>{emp.role}</span>
                      </td>
                      <td>
                        <div className="ed-contact-email">{emp.email}</div>
                        <div className="ed-contact-phone">{emp.phone}</div>
                      </td>
                      <td className="bl-salary-bold tabular-nums">
                        {fmtINR(emp.salary)}
                      </td>
                      <td>{emp.joined}</td>
                      <td>
                        <button
                          type="button"
                          className={`perm-count-btn ${
                            permStats.enabledModules === 0 ? 'is-none' : ''
                          }`}
                          onClick={openEditModal}
                          title="Click to manage section permissions"
                        >
                          <ShieldCheck size={12} />
                          <span>
                            {permStats.enabledModules}/{permStats.totalModules}
                          </span>
                        </button>
                      </td>
                      <td>
                        <div className="ed-row-actions">
                          <button
                            type="button"
                            className="bl-edit-btn"
                            onClick={openEditModal}
                          >
                            <Pencil size={12} />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            className="bl-remove-btn"
                            onClick={() => setConfirmRemoveEmp(emp)}
                          >
                            <Trash2 size={12} />
                            <span>Remove</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Edit Employee Modal */}
      {editingEmp && (
        <div className="bl-backdrop" onClick={() => setEditingEmp(null)}>
          <form
            className="bl-edit-modal is-wide"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSaveEmployeeEdit}
          >
            <div className="bl-modal-head">
              <h3>Edit Employee — {editingEmp.id}</h3>
              <button
                type="button"
                className="bl-close-btn"
                onClick={() => setEditingEmp(null)}
              >
                <X size={16} />
              </button>
            </div>
            <div className="bl-modal-body">
              <div className="bl-m-grid-2">
                <label className="bl-m-label">
                  Employee Name *
                  <input
                    type="text"
                    className="bl-m-input"
                    value={editingEmp.name}
                    onChange={(e) =>
                      setEditingEmp({ ...editingEmp, name: e.target.value })
                    }
                    required
                  />
                </label>
                <label className="bl-m-label">
                  Role *
                  <select
                    className="bl-m-input"
                    value={editingEmp.role}
                    onChange={(e) =>
                      setEditingEmp({ ...editingEmp, role: e.target.value })
                    }
                  >
                    <option value="HR">HR</option>
                    <option value="Accountant">Accountant</option>
                    <option value="Staff">Staff</option>
                  </select>
                </label>
              </div>
              <div className="bl-m-grid-2">
                <label className="bl-m-label">
                  Email
                  <input
                    type="email"
                    className="bl-m-input"
                    value={editingEmp.email || ''}
                    onChange={(e) =>
                      setEditingEmp({ ...editingEmp, email: e.target.value })
                    }
                  />
                </label>
                <label className="bl-m-label">
                  Phone
                  <input
                    type="text"
                    className="bl-m-input"
                    value={editingEmp.phone || ''}
                    onChange={(e) =>
                      setEditingEmp({ ...editingEmp, phone: e.target.value })
                    }
                  />
                </label>
              </div>
              <div className="bl-m-grid-2">
                <label className="bl-m-label">
                  Salary (₹)
                  <input
                    type="number"
                    min="0"
                    className="bl-m-input"
                    value={editingEmp.salary}
                    onChange={(e) =>
                      setEditingEmp({ ...editingEmp, salary: e.target.value })
                    }
                  />
                </label>
                <label className="bl-m-label">
                  Date of Joining
                  <input
                    type="date"
                    className="bl-m-input"
                    value={editingEmp.joined || ''}
                    onChange={(e) =>
                      setEditingEmp({ ...editingEmp, joined: e.target.value })
                    }
                  />
                </label>
              </div>
              <PermissionsSection
                role={editingEmp.role}
                permissions={editingEmp.permissions}
                onChange={(nextPerms) =>
                  setEditingEmp({ ...editingEmp, permissions: nextPerms })
                }
              />
            </div>
            <div className="bl-modal-foot">
              <button
                type="button"
                className="bl-cancel-btn"
                onClick={() => setEditingEmp(null)}
              >
                Cancel
              </button>
              <button type="submit" className="bl-primary-btn">
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Remove Employee Reconfirmation Modal */}
      {confirmRemoveEmp && (
        <div
          className="bl-backdrop"
          onClick={() => setConfirmRemoveEmp(null)}
        >
          <div
            className="bl-confirm-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bl-confirm-icon-wrap">
              <AlertTriangle size={24} className="bl-confirm-icon" />
            </div>
            <h3 className="bl-confirm-title">Remove Employee?</h3>
            <p className="bl-confirm-desc">
              Are you sure you want to remove{' '}
              <strong>{confirmRemoveEmp.name}</strong> ({confirmRemoveEmp.id} •{' '}
              {confirmRemoveEmp.role})?
            </p>
            <div className="bl-confirm-actions">
              <button
                type="button"
                className="bl-cancel-btn"
                onClick={() => setConfirmRemoveEmp(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="bl-confirm-del-btn"
                onClick={handleConfirmRemoveEmployee}
              >
                <Trash2 size={14} />
                <span>Yes, Remove Employee</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
