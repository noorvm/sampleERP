import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ShoppingBag, Receipt, RotateCcw, FileText } from 'lucide-react';
import './SalesBillingTabs.css';

const SALES_TABS = [
  { id: 'new-bill', label: 'New Bill / POS', path: '/sales/new-bill', icon: ShoppingBag },
  { id: 'invoices', label: 'Sales Invoices', path: '/sales/invoices', icon: Receipt },
  { id: 'returns', label: 'Sales Return', path: '/sales/returns', icon: RotateCcw },
  { id: 'quotations', label: 'Quotations', path: '/sales/quotations', icon: FileText },
];

export default function SalesBillingTabs() {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  return (
    <nav className="sb-tabs" aria-label="Sales and billing sections">
      {SALES_TABS.map((tab) => {
        const Icon = tab.icon;
        const isActive = pathname === tab.path;
        return (
          <button
            key={tab.id}
            type="button"
            className={`sb-tab ${isActive ? 'is-active' : ''}`}
            aria-current={isActive ? 'page' : undefined}
            onClick={() => {
              if (!isActive) navigate(tab.path);
            }}
          >
            <Icon size={14} strokeWidth={2} />
            <span>{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
