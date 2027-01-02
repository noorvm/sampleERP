import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { History, ChevronRight } from 'lucide-react';
import { NAV_ITEMS } from '../data/navItems';
import { useErp } from '../context/ErpContext';

function isSubRouteActive(sub, pathname) {
  return (
    pathname === sub.path ||
    (sub.id === 'purchase-invoice' && pathname.startsWith('/purchase/entry')) ||
    (sub.id === 'purchase-return' && pathname.startsWith('/purchase/return/'))
  );
}

export default function Sidebar({ mobileOpen = false, onClose }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { loginLogs, products } = useErp();

  const [openMenuId, setOpenMenuId] = useState(() => {
    const matched = NAV_ITEMS.find(
      (item) =>
        item.children &&
        item.children.some((sub) => isSubRouteActive(sub, location.pathname))
    );
    return matched ? matched.id : null;
  });

  // Auto-expand the active parent group when navigating via links or buttons
  useEffect(() => {
    const matched = NAV_ITEMS.find(
      (item) =>
        item.children &&
        item.children.some((sub) => isSubRouteActive(sub, location.pathname))
    );
    if (matched) {
      setOpenMenuId(matched.id);
    }
  }, [location.pathname]);

  const handleNavigate = (path) => {
    navigate(path);
    onClose?.();
  };

  const activeLoginCount = useMemo(
    () => (loginLogs || []).filter((log) => log.status === 'Active').length,
    [loginLogs]
  );

  const lowStockCount = useMemo(
    () =>
      (products || []).filter(
        (p) => Number(p.qty) <= Number(p.lowStockThreshold || 0)
      ).length,
    [products]
  );

  const toggleMenu = (id) => {
    setOpenMenuId((prev) => (prev === id ? null : id));
  };

  const { topItems, categorizedGroups } = useMemo(() => {
    const top = [];
    const groupMap = new Map();

    NAV_ITEMS.forEach((item) => {
      if (!item.category) {
        top.push(item);
        return;
      }
      if (!groupMap.has(item.category)) {
        groupMap.set(item.category, []);
      }
      groupMap.get(item.category).push(item);
    });

    const groups = Array.from(groupMap.entries()).map(([category, items]) => ({
      category,
      items,
    }));

    return { topItems: top, categorizedGroups: groups };
  }, []);

  const renderNavItem = (item) => {
    const Icon = item.icon;
    const hasChildren = Boolean(item.children?.length);
    const isChildActive =
      hasChildren &&
      item.children.some((c) => isSubRouteActive(c, location.pathname));
    const isSalesBillingActive =
      item.id === 'sales-billing' &&
      location.pathname.startsWith('/sales/') &&
      location.pathname !== '/sales/delivery';
    const isActive =
      (item.path && location.pathname === item.path) ||
      isSalesBillingActive ||
      (item.id === 'Transaction' && location.pathname.startsWith('/transactions')) ||
      (item.id === 'customer-management' && location.pathname.startsWith('/customers/')) ||
      (item.id === 'expense-management' && location.pathname.startsWith('/expenses/')) ||
      isChildActive;
    const isOpen = hasChildren && openMenuId === item.id;
    const showLowStockBadge = item.badgeKey === 'lowStock' && lowStockCount > 0;

    return (
      <li key={item.id}>
        <button
          type="button"
          className={`nav-item-btn ${isActive ? 'active' : ''}`}
          aria-expanded={hasChildren ? isOpen : undefined}
          onClick={() => {
            if (hasChildren) {
              toggleMenu(item.id);
            } else if (item.path) {
              setOpenMenuId(null);
              handleNavigate(item.path);
            }
          }}
        >
          <span className="nav-item-left">
            <span className="nav-icon">
              <Icon size={17} strokeWidth={1.8} />
            </span>
            <span className="nav-item-label">{item.label}</span>
          </span>

          {(showLowStockBadge || hasChildren) && (
            <span className="nav-item-right">
              {showLowStockBadge && (
                <span className="badge-amber" title={`${lowStockCount} low stock items`}>
                  {lowStockCount}
                </span>
              )}
              {hasChildren && (
                <span className={`nav-chevron ${isOpen ? 'open' : ''}`}>
                  <ChevronRight size={15} />
                </span>
              )}
            </span>
          )}
        </button>

        {hasChildren && isOpen && (
          <div className="submenu-wrapper">
            {item.children.map((sub) => {
              const subActive = isSubRouteActive(sub, location.pathname);
              return (
                <button
                  key={sub.id}
                  type="button"
                  className={`submenu-btn ${subActive ? 'active' : ''}`}
                  onClick={() => handleNavigate(sub.path)}
                >
                  <span className="submenu-dot" />
                  <span className="submenu-label">{sub.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </li>
    );
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside className={`sidebar ${mobileOpen ? 'is-open' : ''}`}>
        {/* Navigation List */}
        <nav className="sidebar-nav" aria-label="Main navigation">
          {/* Overview Items */}
          {topItems.length > 0 && (
            <ul className="nav-list">{topItems.map(renderNavItem)}</ul>
          )}

          {/* Categorized Groups */}
          {categorizedGroups.map((group) => (
            <div key={group.category} className="nav-category-group">
              <div className="nav-section-divider" />
              <div className="nav-category-label">{group.category}</div>
              <ul className="nav-list">{group.items.map(renderNavItem)}</ul>
            </div>
          ))}
        </nav>

        {/* Bottom Footer */}
        <div className="sidebar-footer">
          <button
            type="button"
            className={`nav-item-btn ${
              location.pathname === '/login-logs' ? 'active' : ''
            }`}
            onClick={() => {
              setOpenMenuId(null);
              handleNavigate('/login-logs');
            }}
          >
            <span className="nav-item-left">
              <span className="nav-icon">
                <History size={17} strokeWidth={1.8} />
              </span>
              <span className="nav-item-label">Login Logs</span>
            </span>
            <span className="badge-green">{activeLoginCount} active</span>
          </button>
        </div>
      </aside>
    </>
  );
}
