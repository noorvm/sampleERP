import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Store, Menu, X, Settings, LogOut } from 'lucide-react';
import { useErp } from '../context/ErpContext';

export default function Topbar({ mobileMenuOpen, setMobileMenuOpen, onLogout }) {
  const navigate = useNavigate();
  const { companySettings, branches } = useErp();

  const [profileOpen, setProfileOpen] = useState(false);
  const profileMenuRef = useRef(null);

  const storeLabel = branches?.[0]?.name || 'Main Store';

  // Close profile dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleGoToSettings = () => {
    setProfileOpen(false);
    navigate('/settings/company-profile');
  };

  const handleLogout = () => {
    setProfileOpen(false);
    if (onLogout) onLogout();
  };

  return (
    <header className="admin-topbar">
      {/* Left: Mobile toggle + Logo + Company Name + Admin Badge */}
      <div className="tb-left">
        <button
          type="button"
          onClick={() => setMobileMenuOpen?.((v) => !v)}
          className="tb-mobile-btn"
          aria-label="Toggle navigation"
        >
          {mobileMenuOpen ? <X size={16} /> : <Menu size={16} />}
        </button>

        <div className="tb-brand">
          {companySettings?.companyLogo ? (
            <img
              src={companySettings.companyLogo}
              alt={companySettings.companyName || 'SkyeByte ERP'}
              className="tb-logo-img"
            />
          ) : (
            <div className="tb-logo-fallback">SB</div>
          )}

          <span className="tb-company-name">
            {companySettings?.companyName || 'SKYOBYTE RETAIL PVT LTD'}
          </span>

          <span className="tb-role-badge">Admin</span>
        </div>
      </div>

      {/* Right: Single Store Badge + Profile Avatar Dropdown */}
      <div className="tb-right">
        <div className="tb-scope-label">
          <Store size={14} className="tb-scope-icon" />
          <span>{storeLabel}</span>
        </div>

        <span className="topbar-branch-pill">{storeLabel}</span>

        {/* Circular AD Profile Avatar & Dropdown */}
        <div className="tb-profile-wrap" ref={profileMenuRef}>
          <button
            type="button"
            onClick={() => setProfileOpen((prev) => !prev)}
            aria-haspopup="menu"
            aria-expanded={profileOpen}
            aria-label="Admin profile menu"
            className="tb-avatar-btn"
          >
            <span>AD</span>
            <span className="tb-online-dot" />
          </button>

          {profileOpen && (
            <div role="menu" className="tb-dropdown">
              <div className="tb-dropdown-head">
                <div className="tb-dropdown-title-row">
                  <span className="tb-dropdown-name">Admin</span>
                  <span className="tb-super-badge">Super Admin</span>
                </div>
                <div className="tb-dropdown-email">
                  {companySettings?.adminEmail || 'admin@skyebyte.in'}
                </div>
              </div>

              <div className="tb-dropdown-actions">
                <button
                  type="button"
                  role="menuitem"
                  onClick={handleGoToSettings}
                  className="tb-menu-item"
                >
                  <Settings size={15} className="tb-menu-icon" />
                  <span>System Settings</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={handleLogout}
                  className="tb-menu-item is-danger"
                >
                  <LogOut size={15} />
                  <span>Log Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}