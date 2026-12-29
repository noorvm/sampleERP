import {
  LayoutGrid,
  Building2,
  NotebookPen,
  MessageCircle,
  Megaphone,
  ShoppingBag,
  Users,
  Package,
  PackageCheck,
  ShoppingCart,
  Truck,
  Wallet,
  Receipt,
  BarChart2,
  UserCog,
  Wrench,
  CreditCardPlus,
  CheckCircle2,
} from 'lucide-react';
import icon from 'lucide-react/icons/';
export const NAV_ITEMS = [
  // Overview (pinned at top)
  {
    id: 'dashboard',
    label: 'Dashboard',
    path: '/dashboard',
    icon: LayoutGrid,
  },
  {
    id: 'branch-management',
    label: 'Branch Management',
    path: '/branches',
    icon: Building2,
  },
  {
    id: 'technician-info',
    label: 'Technician Info',
    path: '/technician-info',
    icon: Wrench,
  },
  {
    id: 'notepad',
    label: 'Notepad',
    path: '/notepad',
    icon: NotebookPen,
  },
    {
    id: 'whatsapp-hub',
    label: 'WhatsApp',
    path: '/whatsapp',
    icon: MessageCircle,
  },

  // Sales & Customers
  {
    id: 'sales-billing',
    label: 'Sales & Billing',
    category: 'Sales & Customers',
    path: '/sales/new-bill',
    icon: ShoppingBag,
  },
  {
    id: 'Camera',
    label: 'Camera',
    icon: Camera,
  },
  {
    id: 'customer-management',
    label: 'Customers (CRM)',
    category: 'Sales & Customers',
    path: '/customers/list',
    icon: Users,
  },
  {
    id: 'delivery-management',
    label: 'Delivery',
    category: 'Sales & Customers',
    path: '/sales/delivery',
    icon: PackageCheck,
  },

  // Inventory & Purchases
  {
    id: 'inventory-management',
    label: 'Inventory',
    category: 'Inventory & Purchases',
    icon: Package,
    badgeKey: 'lowStock',
    children: [
      { id: 'product-master', label: 'Product Details', path: '/inventory/product-master' },
      { id: 'stock-entry', label: 'Stock Entry', path: '/inventory/stock-entry' },
      { id: 'product-categories', label: 'Product Categories', path: '/inventory/categories' },
      { id: 'low-stock-alerts', label: 'Low Stock Alerts', path: '/inventory/low-stock' },
    ],
  },
  {
    id: 'purchase-management',
    label: 'Purchases',
    category: 'Inventory & Purchases',
    icon: ShoppingCart,
    children: [
      { id: 'purchase-invoice', label: 'Purchase Invoice', path: '/purchase/invoice' },
      { id: 'purchase-return', label: 'Purchase Return', path: '/purchase/return' },
    ],
  },
  {
    id: 'supplier-management',
    label: 'Suppliers',
    category: 'Inventory & Purchases',
    icon: Truck,
    children: [
      { id: 'supplier-list', label: 'Supplier List', path: '/suppliers/list' },
      { id: 'add-supplier', label: 'Add Supplier', path: '/suppliers/add' },
    ],
  },

  // Finance & Reports
  {
    id: 'expense-management',
    label: 'Expenses',
    category: 'Finance & Reports',
    icon: Wallet,
    children: [
      { id: 'add-expense', label: 'Add Expense', path: '/expenses/add' },
      { id: 'expense-categories', label: 'Expense Categories', path: '/expenses/categories' },
      { id: 'expense-reports', label: 'Expense Reports', path: '/expenses/reports' },
    ],
  },
  {
    id: 'gst-tax-management',
    label: 'GST & Tax',
    category: 'Finance & Reports',
    icon: Receipt,
    children: [
      { id: 'gst-dashboard', label: 'GST Dashboard', path: '/gst/dashboard' },
      { id: 'gst-registration', label: 'GST Registration Details', path: '/gst/registration' },
      { id: 'cgst-sgst-igst', label: 'CGST / SGST / IGST', path: '/gst/tax-rates' },
      { id: 'gst-sales-register', label: 'GST Sales Register', path: '/gst/sales-register' },
      { id: 'gst-purchase-register', label: 'GST Purchase Register', path: '/gst/purchase-register' },
      { id: 'gstr-1', label: 'GSTR-1 Reports', path: '/gst/gstr-1' },
      { id: 'gstr-3b', label: 'GSTR-3B Summary', path: '/gst/gstr-3b' },
      { id: 'hsn-summary', label: 'HSN Summary', path: '/gst/hsn-summary' },
      { id: 'itc', label: 'Input Tax Credit (ITC)', path: '/gst/itc' },
      { id: 'rcm', label: 'Reverse Charge (RCM)', path: '/gst/rcm' },
      { id: 'e-invoice', label: 'E-Invoice', path: '/gst/e-invoice' },
      { id: 'e-way-bill', label: 'E-Way Bill', path: '/gst/e-way-bill' },
      { id: 'gst-reconciliation', label: 'GST Reconciliation', path: '/gst/reconciliation' },
      { id: 'tax-reports', label: 'Tax Reports', path: '/gst/tax-reports' },
    ],
  },
  {
    id: 'reports-analytics',
    label: 'Reports & Analytics',
    category: 'Finance & Reports',
    icon: BarChart2,
    children: [
      { id: 'sales-reports', label: 'Sales Reports', path: '/reports/sales' },
      { id: 'purchase-reports', label: 'Purchase Reports', path: '/reports/purchase' },
      { id: 'profit-reports', label: 'Profit Reports', path: '/reports/profit' },
      { id: 'balance-report', label: 'Balance Report', path: '/reports/balance' },
      { id: 'stock-reports', label: 'Stock Reports', path: '/reports/stock' },
      { id: 'product-wise-profit', label: 'Product-wise Profit', path: '/reports/product-profit' },
      { id: 'calendar-view', label: 'Calendar View', path: '/reports/calendar' },
    ],
  },
  {
    id: 'Transaction',
    label: 'Transaction',
    category: 'Finance & Reports',
    path: '/transactions/upi',
    icon: CreditCardPlus,
  },

  // People & Approvals
  {
    id: 'employee-management',
    label: 'Employees management',
    category: 'People & Approvals',
    icon: UserCog,
    children: [
      { id: 'employee-details', label: 'Employee Details', path: '/hr/employee-details' },
      { id: 'create-user', label: 'Create User', path: '/users/create' },
      { id: 'user-document', label: 'User Document', path: '/users/activity-tracking' },
    ],
  },
 /* {
    id: 'approval-management',
    label: 'Approvals',
    category: 'People & Approvals',
    icon: CheckCircle2,
    children: [
      { id: 'invoice-approval', label: 'Invoice Approval', path: '/approvals/invoices' },
      { id: 'purchase-approval', label: 'Purchase Approval', path: '/approvals/purchases' },
      { id: 'discount-approval', label: 'Discount Approval', path: '/approvals/discounts' },
      { id: 'stock-adjustment-approval', label: 'Stock Adjustment Approval', path: '/approvals/stock-adjustments' },
      { id: 'expense-approval', label: 'Expense Approval', path: '/approvals/expenses' },
      { id: 'payment-approval', label: 'Payment Approval', path: '/approvals/payments' },
      { id: 'credit-limit-approval', label: 'Credit Limit Approval', path: '/approvals/credit-limits' },
      { id: 'cancellation-approval', label: 'Cancellation Approval', path: '/approvals/cancellations' },
    ],
  }, */

  // Other
  {
    id: 'marketing',
    label: 'Marketing',
    category: 'Other',
    path: '/marketing',
    icon: Megaphone,
  },
];
