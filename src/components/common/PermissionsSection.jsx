import React, { useMemo, useState } from 'react';
import { ChevronDown, RotateCcw, ShieldCheck } from 'lucide-react';
import {
  PERMISSION_ACTIONS,
  PERMISSION_GROUPS,
  countEnabledPermissions,
  createEmptyPermissions,
  createFullPermissions,
  getDefaultPermissionsForRole,
  getGroupStats,
  normalizePermissions,
} from '../../data/permissionsData';
import './PermissionsSection.css';

export default function PermissionsSection({
  permissions,
  onChange,
  role = 'Staff',
  title = 'Section & Action Permissions',
  hint = 'Admin controls which sections this employee can access and operate',
  defaultOpenGroupId = 'inventory',
}) {
  const [openGroups, setOpenGroups] = useState(() =>
    defaultOpenGroupId ? { [defaultOpenGroupId]: true } : {}
  );

  const normalized = useMemo(
    () => normalizePermissions(permissions, role),
    [permissions, role]
  );

  const totalStats = useMemo(
    () => countEnabledPermissions(normalized),
    [normalized]
  );

  const toggleGroupOpen = (groupId) => {
    setOpenGroups((prev) => ({ ...prev, [groupId]: !prev[groupId] }));
  };

  const handleToggleCell = (moduleId, actionKey) => {
    const current = normalized[moduleId];
    onChange?.({
      ...normalized,
      [moduleId]: {
        ...current,
        [actionKey]: !current[actionKey],
      },
    });
  };

  const handleToggleModuleRow = (moduleId) => {
    const current = normalized[moduleId];
    const allChecked = PERMISSION_ACTIONS.every((a) => current[a.key]);
    const nextVal = !allChecked;
    const nextRow = {};
    for (const act of PERMISSION_ACTIONS) nextRow[act.key] = nextVal;
    onChange?.({
      ...normalized,
      [moduleId]: nextRow,
    });
  };

  const handleToggleGroupColumn = (group, actionKey) => {
    const allChecked = group.modules.every((m) => normalized[m.id][actionKey]);
    const nextVal = !allChecked;
    const next = { ...normalized };
    for (const m of group.modules) {
      next[m.id] = { ...next[m.id], [actionKey]: nextVal };
    }
    onChange?.(next);
  };

  const handleToggleGroupAll = (group) => {
    const stats = getGroupStats(group, normalized);
    const nextVal = stats.enabledActions < stats.totalActions;
    const next = { ...normalized };
    for (const m of group.modules) {
      const row = {};
      for (const act of PERMISSION_ACTIONS) row[act.key] = nextVal;
      next[m.id] = row;
    }
    onChange?.(next);
  };

  return (
    <div className="perm-section">
      <div className="perm-header">
        <div className="perm-title-wrap">
          <div className="perm-title-row">
            <ShieldCheck size={16} className="perm-title-icon" />
            <span className="perm-title">{title}</span>
            <span className="perm-summary-pill">
              {totalStats.enabledModules} / {totalStats.totalModules} sections
              {' • '}
              {totalStats.enabledActions} actions
            </span>
          </div>
          <span className="perm-hint">{hint}</span>
        </div>

        <div className="perm-bulk-actions">
          <button
            type="button"
            className="perm-bulk-btn"
            onClick={() => onChange?.(createFullPermissions())}
          >
            Select All
          </button>
          <button
            type="button"
            className="perm-bulk-btn"
            onClick={() => onChange?.(createEmptyPermissions())}
          >
            Clear All
          </button>
          <button
            type="button"
            className="perm-bulk-btn"
            onClick={() => onChange?.(getDefaultPermissionsForRole(role))}
            title={`Reset to default permissions for ${role}`}
          >
            <RotateCcw size={12} />
            <span>{role} Default</span>
          </button>
        </div>
      </div>

      <div className="perm-accordion-list">
        {PERMISSION_GROUPS.map((group) => {
          const isOpen = Boolean(openGroups[group.id]);
          const stats = getGroupStats(group, normalized);
          const allGroupSelected = stats.enabledActions === stats.totalActions;

          return (
            <div
              key={group.id}
              className={`perm-group ${isOpen ? 'is-open' : ''}`}
            >
              <div className="perm-group-head">
                <button
                  type="button"
                  className="perm-group-head-btn"
                  aria-expanded={isOpen}
                  onClick={() => toggleGroupOpen(group.id)}
                >
                  <span className="perm-group-left">
                    <span className="perm-group-label">{group.label}</span>
                    <span
                      className={`perm-group-count ${
                        stats.enabledModules > 0 ? 'has-active' : ''
                      }`}
                    >
                      {stats.enabledModules}/{stats.totalModules}
                    </span>
                  </span>
                </button>

                <div className="perm-group-right">
                  <button
                    type="button"
                    className="perm-group-toggle-all"
                    onClick={() => handleToggleGroupAll(group)}
                  >
                    {allGroupSelected ? 'Clear' : 'Allow All'}
                  </button>
                  <button
                    type="button"
                    className="perm-group-chevron-btn"
                    aria-label={`${isOpen ? 'Collapse' : 'Expand'} ${group.label}`}
                    onClick={() => toggleGroupOpen(group.id)}
                  >
                    <ChevronDown
                      size={16}
                      className={`perm-chevron ${isOpen ? 'is-open' : ''}`}
                    />
                  </button>
                </div>
              </div>

              {isOpen && (
                <div className="perm-table-wrap">
                  <table className="perm-table">
                    <thead>
                      <tr>
                        <th className="perm-col-module">Module</th>
                        {PERMISSION_ACTIONS.map((act) => {
                          const allColChecked = group.modules.every(
                            (m) => normalized[m.id][act.key]
                          );
                          return (
                            <th key={act.key}>
                              <label className="perm-col-head-inner">
                                <input
                                  type="checkbox"
                                  className="perm-checkbox"
                                  checked={allColChecked}
                                  onChange={() =>
                                    handleToggleGroupColumn(group, act.key)
                                  }
                                  aria-label={`Toggle ${act.label} for ${group.label}`}
                                />
                                <span>{act.label}</span>
                              </label>
                            </th>
                          );
                        })}
                      </tr>
                    </thead>
                    <tbody>
                      {group.modules.map((mod) => {
                        const modPerm = normalized[mod.id];
                        return (
                          <tr key={mod.id}>
                            <td className="perm-cell-module">
                              <button
                                type="button"
                                className="perm-module-btn"
                                onClick={() => handleToggleModuleRow(mod.id)}
                                title={`Toggle all permissions for ${mod.label}`}
                              >
                                {mod.label}
                              </button>
                            </td>
                            {PERMISSION_ACTIONS.map((act) => (
                              <td key={act.key}>
                                <input
                                  type="checkbox"
                                  className="perm-checkbox"
                                  checked={Boolean(modPerm[act.key])}
                                  onChange={() =>
                                    handleToggleCell(mod.id, act.key)
                                  }
                                  aria-label={`${mod.label} ${act.label}`}
                                />
                              </td>
                            ))}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
