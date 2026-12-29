import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Smartphone, Banknote, Landmark } from 'lucide-react';
import './SalesBillingTabs.css';

const TRANSACTION_TABS = [
  { id: 'upi', label: 'UPI', path: '/transactions/upi', icon: Smartphone },
  { id: 'cash', label: 'Cash', path: '/transactions/cash', icon: Banknote },
  { id: 'bank', label: 'Bank', path: '/transactions/bank', icon: Landmark },
];

export default function TransactionTabs() {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  return (
    <nav className="sb-tabs" aria-label="Transaction payment modes">
      {TRANSACTION_TABS.map((tab) => {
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
