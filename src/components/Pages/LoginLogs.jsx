import React, { useMemo, useState } from 'react';
import { Activity, ClipboardList, Search } from 'lucide-react';

const DUMMY_LOGIN_SESSIONS = [
  {
    id: 'LOG-01',
    name: 'Safwan P K',
    email: 'safwan.hr@skyebyte.in',
    role: 'HR',
    branch: 'Main Store',
    loginDate: '2026-12-09',
    loginTime: '09:04 AM',
    logoutTime: null,
    active: true,
    avatarBg: '#1d4ed8',
  },
  {
    id: 'LOG-02',
    name: 'Meera Nair',
    email: 'meera.nair@skyebyte.in',
    role: 'Accountant',
    branch: 'Main Store',
    loginDate: '2026-12-09',
    loginTime: '09:12 AM',
    logoutTime: null,
    active: true,
    avatarBg: '#b45309',
  },
  {
    id: 'LOG-03',
    name: 'Rahul Krishnan',
    email: 'rahul.k@skyebyte.in',
    role: 'Staff',
    branch: 'Main Store',
    loginDate: '2026-12-08',
    loginTime: '09:00 AM',
    logoutTime: '06:15 PM',
    active: false,
    avatarBg: '#4338ca',
  },
];

const DUMMY_USER_OPERATIONS = [
  // HR (1)
  {
    id: 'OP-01',
    dateTime: '2026-12-12 02:40 PM',
    userName: 'Safwan P K',
    email: 'safwan.hr@skyebyte.in',
    empId: 'EMP-1005',
    role: 'HR',
    branch: 'Main Store',
    type: 'Request',
    module: 'Salary Statement',
    refId: 'SAL-2026-11',
    details:
      'Submitted monthly salary statement request (SAL-2026-11) for store employees to Admin.',
  },

  // Staff (1)
  {
    id: 'OP-02',
    dateTime: '2026-12-12 04:18 PM',
    userName: 'Rahul Krishnan',
    email: 'rahul.k@skyebyte.in',
    empId: 'EMP-1003',
    role: 'Staff',
    branch: 'Main Store',
    type: 'Operation',
    module: 'POS Billing',
    refId: 'INV-2026-418',
    details:
      'Generated B2C retail tax invoice (INV-2026-418) for ₹14,850.00 via UPI.',
  },

  // Accountant (1)
  {
    id: 'OP-03',
    dateTime: '2026-12-12 04:05 PM',
    userName: 'Meera Nair',
    email: 'meera.nair@skyebyte.in',
    empId: 'EMP-1002',
    role: 'Accountant',
    branch: 'Main Store',
    type: 'Request',
    module: 'Purchase Entry',
    refId: 'REQ-1041',
    details:
      'Sent new stock addition request (REQ-1041) for 25 PCS Samsung Galaxy A55 5G to Admin.',
  },
];

const getInitials = (name) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

export default function LoginLogs() {
  const [activeTab, setActiveTab] = useState('inspection'); // 'inspection' | 'operations'
  const [opRoleFilter, setOpRoleFilter] = useState('HR'); // 'HR' | 'Staff' | 'Accountant'
  const [activityType, setActivityType] = useState('ALL'); // 'ALL' | 'Request' | 'Change' | 'Operation'
  const [searchQuery, setSearchQuery] = useState('');

  const roleCounts = useMemo(
    () => ({
      HR: DUMMY_USER_OPERATIONS.filter((o) => o.role === 'HR').length,
      Staff: DUMMY_USER_OPERATIONS.filter((o) => o.role === 'Staff').length,
      Accountant: DUMMY_USER_OPERATIONS.filter((o) => o.role === 'Accountant').length,
    }),
    []
  );

  const filteredOperations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return DUMMY_USER_OPERATIONS.filter((op) => {
      const matchesRole = op.role === opRoleFilter;
      const matchesType = activityType === 'ALL' || op.type === activityType;
      const matchesSearch =
        !q ||
        op.userName.toLowerCase().includes(q) ||
        op.empId.toLowerCase().includes(q) ||
        op.refId.toLowerCase().includes(q) ||
        op.module.toLowerCase().includes(q) ||
        op.details.toLowerCase().includes(q) ||
        op.branch.toLowerCase().includes(q);
      return matchesRole && matchesType && matchesSearch;
    });
  }, [opRoleFilter, activityType, searchQuery]);

  const getRoleBadgeClass = (role) => {
    if (role === 'HR') return 'll-role-pill is-hr';
    if (role === 'Accountant') return 'll-role-pill is-acc';
    return 'll-role-pill is-staff';
  };

  const getTypeBadgeClass = (type) => {
    if (type === 'Request') return 'll-type-pill is-request';
    if (type === 'Change') return 'll-type-pill is-change';
    return 'll-type-pill is-operation';
  };

  return (
    <div className="ll-page">
      {/* Top Header & Underline Tabs Card */}
      <div className="ll-top-card">
        <div className="ll-top-title-row">
          <h1 className="ll-main-title">Login Logs &amp; User Operations</h1>
          <span className="ll-branch-pill">Main Store</span>
        </div>

        <div className="ll-tabs">
          <button
            type="button"
            className={`ll-tab ${activeTab === 'inspection' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('inspection')}
          >
            <Activity size={15} />
            <span>Login Inspection</span>
            <span className="ll-tab-count">{DUMMY_LOGIN_SESSIONS.length}</span>
          </button>

          <button
            type="button"
            className={`ll-tab ${activeTab === 'operations' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('operations')}
          >
            <ClipboardList size={15} />
            <span>User Operation</span>
            <span className="ll-tab-count">{DUMMY_USER_OPERATIONS.length}</span>
          </button>
        </div>
      </div>

      {/* ================= TAB 1: LOGIN INSPECTION ================= */}
      {activeTab === 'inspection' && (
        <div className="ll-card">
          <div className="ll-card-header">
            <div className="ll-card-title-group">
              <Activity size={17} className="ll-card-icon" />
              <h2 className="ll-card-title">Application Login Activity</h2>
            </div>
            <span className="ll-sessions-pill">
              {DUMMY_LOGIN_SESSIONS.length} Sessions
            </span>
          </div>

          <div className="ll-table-wrap">
            <table className="ll-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Login Date &amp; Time</th>
                  <th>Logout Time</th>
                </tr>
              </thead>
              <tbody>
                {DUMMY_LOGIN_SESSIONS.map((s) => (
                  <tr key={s.id}>
                    {/* User */}
                    <td>
                      <div className="ll-user-cell">
                        <div
                          className="ll-avatar"
                          style={{ backgroundColor: s.avatarBg }}
                        >
                          {getInitials(s.name)}
                        </div>
                        <div>
                          <div className="ll-user-name">{s.name}</div>
                          <div className="ll-user-sub">{s.email}</div>
                        </div>
                      </div>
                    </td>

                    {/* Role */}
                    <td>
                      <span className={getRoleBadgeClass(s.role)}>{s.role}</span>
                    </td>

                    {/* Login Date & Time */}
                    <td>
                      <div className="ll-login-date">{s.loginDate}</div>
                      <div className="ll-login-time">{s.loginTime}</div>
                    </td>

                    {/* Logout Time / Active Session */}
                    <td>
                      {s.active ? (
                        <span className="ll-active-pill">Active Session</span>
                      ) : (
                        <span className="ll-logout-time">{s.logoutTime}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= TAB 2: USER OPERATION ================= */}
      {activeTab === 'operations' && (
        <>
          {/* Filter Bar Card */}
          <div className="ll-filter-card">
            <div className="ll-role-segment">
              {(['HR', 'Staff', 'Accountant']).map((r) => (
                <button
                  key={r}
                  type="button"
                  className={`ll-seg-btn ${opRoleFilter === r ? 'is-active' : ''}`}
                  onClick={() => setOpRoleFilter(r)}
                >
                  {r} ({roleCounts[r]})
                </button>
              ))}
            </div>

            <div className="ll-filter-right">
              <select
                className="ll-activity-select"
                value={activityType}
                onChange={(e) => setActivityType(e.target.value)}
              >
                <option value="ALL">All Activities</option>
                <option value="Request">Request</option>
                <option value="Change">Change</option>
                <option value="Operation">Operation</option>
              </select>

              <div className="ll-search-box">
                <Search size={14} className="ll-search-icon" />
                <input
                  type="text"
                  className="ll-search-input"
                  placeholder="Search user, ref ID, module, details..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Operations Table Card */}
          <div className="ll-card">
            <div className="ll-table-wrap">
              <table className="ll-table">
                <thead>
                  <tr>
                    <th>Date &amp; Time</th>
                    <th>Performed By</th>
                    <th>Type</th>
                    <th>Module &amp; Ref ID</th>
                    <th>Operation / Change / Request Details &amp; Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOperations.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="ll-empty">
                        No operations match the selected filter.
                      </td>
                    </tr>
                  ) : (
                    filteredOperations.map((op) => (
                      <tr key={op.id}>
                        {/* Date & Time */}
                        <td className="ll-op-datetime">{op.dateTime}</td>

                        {/* Performed By */}
                        <td>
                          <div className="ll-user-cell">
                            <div className="ll-avatar ll-avatar-blue">
                              {getInitials(op.userName)}
                            </div>
                            <div>
                              <div className="ll-user-name">{op.userName}</div>
                              <div className="ll-user-sub">
                                {op.email} • {op.empId}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Type Pill */}
                        <td>
                          <span className={getTypeBadgeClass(op.type)}>
                            {op.type}
                          </span>
                        </td>

                        {/* Module & Ref ID */}
                        <td>
                          <div className="ll-module-name">{op.module}</div>
                          <span className="ll-ref-tag">{op.refId}</span>
                        </td>

                        {/* Operation Details */}
                        <td className="ll-op-details">{op.details}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}