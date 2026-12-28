import React, { useMemo, useState } from 'react';
import { Users, Eye, Pencil, Trash2, AlertTriangle, X } from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import PermissionsSection from '../common/PermissionsSection';
import {
  PERMISSION_GROUPS,
  countEnabledPermissions,
  getGroupStats,
  normalizePermissions,
} from '../../data/permissionsData';

const getInitials = (name) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

export default function UserAccounts() {
  const { userAccounts: users, updateUserAccountRecord, removeUserAccount } = useErp();
  const [activeTab, setActiveTab] = useState('ALL'); // 'ALL' | 'Staff' | 'Accountant' | 'HR'
  const [viewingUser, setViewingUser] = useState(null);
  const [editingUser, setEditingUser] = useState(null);
  const [confirmRemoveUser, setConfirmRemoveUser] = useState(null);

  const counts = useMemo(
    () => ({
      ALL: users.length,
      Staff: users.filter((u) => u.role === 'Staff').length,
      Accountant: users.filter((u) => u.role === 'Accountant').length,
      HR: users.filter((u) => u.role === 'HR').length,
    }),
    [users]
  );

  const tabs = [
    { key: 'ALL', label: 'All Users', count: counts.ALL, heading: 'All Users', pill: `${counts.ALL} Users` },
    { key: 'Staff', label: 'Staff Members', count: counts.Staff, heading: 'Staff Members', pill: `${counts.Staff} Members` },
    { key: 'Accountant', label: 'Accountants', count: counts.Accountant, heading: 'Accountants', pill: `${counts.Accountant} Accountants` },
    { key: 'HR', label: 'HR', count: counts.HR, heading: 'HR', pill: `${counts.HR} HR` },
  ];

  const currentTabMeta = tabs.find((t) => t.key === activeTab) || tabs[0];

  const filteredUsers = useMemo(() => {
    if (activeTab === 'ALL') return users;
    return users.filter((u) => u.role === activeTab);
  }, [users, activeTab]);

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!editingUser) return;
    updateUserAccountRecord(editingUser.id, {
      ...editingUser,
      salary: Number(editingUser.salary || 0),
      permissions: normalizePermissions(editingUser.permissions, editingUser.role),
    });
    setEditingUser(null);
  };

  const handleConfirmRemove = () => {
    if (!confirmRemoveUser) return;
    removeUserAccount(confirmRemoveUser.id);
    if (viewingUser?.id === confirmRemoveUser.id) setViewingUser(null);
    if (editingUser?.id === confirmRemoveUser.id) setEditingUser(null);
    setConfirmRemoveUser(null);
  };

  return (
    <div className="ua-page">
      {/* Top Underline Filter Tabs (1st Section: All Users) */}
      <div className="ua-tabs-bar">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              className={`ua-tab ${isActive ? 'is-active' : ''}`}
              onClick={() => setActiveTab(tab.key)}
            >
              <span>{tab.label}</span>
              <span className="ua-tab-badge">{tab.count}</span>
            </button>
          );
        })}
      </div>

      {/* Main Directory Card */}
      <div className="ua-card">
        <div className="ua-card-header">
          <div className="ua-card-title-group">
            <Users size={17} className="ua-card-icon" />
            <h2 className="ua-card-title">{currentTabMeta.heading}</h2>
          </div>
          <span className="ua-count-pill">{currentTabMeta.pill}</span>
        </div>

        <div className="ua-table-wrap">
          <table className="ua-table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>User ID</th>
                <th>Email &amp; Phone</th>
                <th>Salary</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user.id}>
                  {/* Employee Avatar + Name + Role */}
                  <td>
                    <div className="ua-emp-cell">
                      <div
                        className="ua-avatar"
                        style={{ backgroundColor: user.avatarBg }}
                      >
                        {user.photoPreview ? (
                          <img src={user.photoPreview} alt={user.name} className="cu-avatar-img" />
                        ) : (
                          getInitials(user.name)
                        )}
                      </div>
                      <div>
                        <div className="ua-emp-name">{user.name}</div>
                        <div className="ua-emp-role">{user.role}</div>
                      </div>
                    </div>
                  </td>

                  {/* User ID */}
                  <td className="ua-user-id">{user.id}</td>

                  {/* Email & Phone */}
                  <td>
                    <div className="ua-email">{user.email}</div>
                    <div className="ua-phone">{user.phone}</div>
                  </td>

                  {/* Salary + Monthly Wage Pill */}
                  <td>
                    <div className="ua-salary-line">
                      <strong>₹ {Number(user.salary).toLocaleString('en-IN')}</strong>{' '}
                      <span className="ua-salary-unit">
                        {user.salaryType === 'Daily Wage' ? '/ day' : '/ month'}
                      </span>
                    </div>
                    <span className="ua-wage-pill">{user.salaryType}</span>
                  </td>

                  {/* Joined */}
                  <td className="ua-joined">{user.joined}</td>

                  {/* Actions */}
                  <td>
                    <div className="ua-actions">
                      <button
                        type="button"
                        className="ua-action-btn"
                        onClick={() => setViewingUser(user)}
                      >
                        <Eye size={13} />
                        <span>View</span>
                      </button>
                      <button
                        type="button"
                        className="ua-action-btn"
                        onClick={() =>
                          setEditingUser({
                            ...user,
                            permissions: normalizePermissions(user.permissions, user.role),
                          })
                        }
                      >
                        <Pencil size={13} />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        className="ua-action-btn ua-action-btn-danger"
                        onClick={() => setConfirmRemoveUser(user)}
                      >
                        <Trash2 size={13} />
                        <span>Remove</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

{/* Employee Profile Modal */}
{viewingUser && (
  <div className="ua-modal-backdrop" onClick={() => setViewingUser(null)}>
    <div className="ep-modal" onClick={(e) => e.stopPropagation()}>
      {/* Header */}
      <div className="ep-header">
        <div>
          <h3 className="ep-title">Employee Profile</h3>
          <div className="ep-subtitle">{viewingUser.id}</div>
        </div>
        <button
          type="button"
          className="ep-close-btn"
          onClick={() => setViewingUser(null)}
          aria-label="Close"
        >
          <X size={18} />
        </button>
      </div>

      {/* Avatar + Name + Role Pill + Branch */}
      <div className="ep-identity">
        <div
          className="ep-avatar"
          style={{ backgroundColor: viewingUser.avatarBg }}
        >
          {viewingUser.photoPreview ? (
            <img src={viewingUser.photoPreview} alt={viewingUser.name} className="cu-avatar-img" />
          ) : (
            getInitials(viewingUser.name)
          )}
        </div>

        <div>
          <div className="ep-name">{viewingUser.name}</div>
          <div className="ep-meta">
            <span className="ep-role-pill">{viewingUser.role}</span>
          </div>
        </div>
      </div>

      {/* Rounded Inner Details Card */}
      <div className="ep-details-card">
        <div className="ep-grid-2">
          <div className="ep-field">
            <span className="ep-label">USER ID</span>
            <span className="ep-value ep-mono">{viewingUser.id}</span>
          </div>

          <div className="ep-field">
            <span className="ep-label">COMPENSATION</span>
            <div className="ep-comp-line">
              <span className="ep-value">
                ₹ {Number(viewingUser.salary).toLocaleString('en-IN')}
              </span>
              <span className="ep-comp-unit">
                {viewingUser.salaryType === 'Daily Wage' ? '/ day' : '/ month'}
              </span>
            </div>
            <div>
              <span className="ep-wage-pill">{viewingUser.salaryType}</span>
            </div>
          </div>

          <div className="ep-field">
            <span className="ep-label">EMAIL</span>
            <span className="ep-value">{viewingUser.email}</span>
          </div>

          <div className="ep-field">
            <span className="ep-label">PHONE</span>
            <span className="ep-value">{viewingUser.phone}</span>
          </div>

          <div className="ep-field">
            <span className="ep-label">DATE OF JOINING</span>
            <span className="ep-value">{viewingUser.joined}</span>
          </div>
        </div>
      </div>

      {/* Section Access Summary */}
      {(() => {
        const viewPerms = normalizePermissions(viewingUser.permissions, viewingUser.role);
        const viewStats = countEnabledPermissions(viewPerms);
        return (
          <div className="perm-profile-card">
            <div className="perm-profile-head">
              <span>Section Access</span>
              <span>
                {viewStats.enabledModules} / {viewStats.totalModules} sections
              </span>
            </div>
            <div className="perm-profile-groups">
              {PERMISSION_GROUPS.map((grp) => {
                const gs = getGroupStats(grp, viewPerms);
                return (
                  <div key={grp.id} className="perm-profile-row">
                    <span>{grp.label}</span>
                    <span className="perm-mini-pill">
                      {gs.enabledModules}/{gs.totalModules} modules
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })()}
    </div>
  </div>
)}

      {/* Edit User Modal */}
      {editingUser && (
        <div className="ua-modal-backdrop" onClick={() => setEditingUser(null)}>
          <form
            className="ua-modal"
            style={{ maxWidth: '760px', width: '100%', maxHeight: '90vh', overflowY: 'auto' }}
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSaveEdit}
          >
            <div className="ua-modal-head">
              <h3>Edit Employee ({editingUser.id})</h3>
              <button
                type="button"
                className="ua-close-btn"
                onClick={() => setEditingUser(null)}
              >
                <X size={16} />
              </button>
            </div>

            <div className="ua-modal-form">
              <label className="ua-m-label">
                Full Name
                <input
                  type="text"
                  className="ua-m-input"
                  value={editingUser.name}
                  onChange={(e) => setEditingUser({ ...editingUser, name: e.target.value })}
                />
              </label>

              <label className="ua-m-label">
                Role
                <select
                  className="ua-m-input"
                  value={editingUser.role}
                  onChange={(e) => setEditingUser({ ...editingUser, role: e.target.value })}
                >
                  <option value="Staff">Staff</option>
                  <option value="Accountant">Accountant</option>
                  <option value="HR">HR</option>
                </select>
              </label>

              <div className="ua-m-grid-2">
                <label className="ua-m-label">
                  Email
                  <input
                    type="email"
                    className="ua-m-input"
                    value={editingUser.email}
                    onChange={(e) => setEditingUser({ ...editingUser, email: e.target.value })}
                  />
                </label>

                <label className="ua-m-label">
                  Phone
                  <input
                    type="text"
                    className="ua-m-input"
                    value={editingUser.phone}
                    onChange={(e) => setEditingUser({ ...editingUser, phone: e.target.value })}
                  />
                </label>
              </div>

              <label className="ua-m-label">
                Salary (₹)
                <input
                  type="number"
                  className="ua-m-input"
                  value={editingUser.salary}
                  onChange={(e) => setEditingUser({ ...editingUser, salary: e.target.value })}
                />
              </label>

              <PermissionsSection
                role={editingUser.role}
                permissions={editingUser.permissions}
                onChange={(nextPerms) =>
                  setEditingUser({ ...editingUser, permissions: nextPerms })
                }
              />

              <div className="ua-modal-foot">
                <button
                  type="button"
                  className="ua-action-btn"
                  onClick={() => setEditingUser(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="ua-save-btn">
                  Save Changes
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Confirm Remove User Modal */}
      {confirmRemoveUser && (
        <div className="ua-modal-backdrop" onClick={() => setConfirmRemoveUser(null)}>
          <div className="ua-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ua-modal-head">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <AlertTriangle size={17} color="#dc2626" />
                <h3>Remove User ({confirmRemoveUser.id})</h3>
              </div>
              <button
                type="button"
                className="ua-close-btn"
                onClick={() => setConfirmRemoveUser(null)}
              >
                <X size={16} />
              </button>
            </div>
            <div className="ua-modal-form">
              <p style={{ margin: 0, fontSize: '13.5px', color: '#334155', lineHeight: 1.5 }}>
                Are you sure you want to remove <strong>{confirmRemoveUser.name}</strong>? All
                associated documents in the Employee Documents &amp; KYC Vault will be automatically
                deleted.
              </p>
              <div className="ua-modal-foot">
                <button
                  type="button"
                  className="ua-action-btn"
                  onClick={() => setConfirmRemoveUser(null)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="ua-save-btn ua-remove-confirm-btn"
                  onClick={handleConfirmRemove}
                >
                  Remove User
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}