export const PERMISSION_ACTIONS = [
  { key: 'create', label: 'Create' },
  { key: 'edit', label: 'Edit' },
  { key: 'delete', label: 'Delete' },
  { key: 'view', label: 'View' },
];

export const PERMISSION_GROUPS = [
  {
    id: 'inventory',
    label: 'Inventory',
    modules: [
      { id: 'inventory-products', label: 'Product Details' },
      { id: 'inventory-stock-entry', label: 'Stock Entry' },
      { id: 'inventory-categories', label: 'Product Categories' },
      { id: 'inventory-low-stock', label: 'Low Stock Alerts' },
    ],
  },
  {
    id: 'sales',
    label: 'Sales & Customers',
    modules: [
      { id: 'sales-pos', label: 'New Bill / POS' },
      { id: 'sales-invoices', label: 'Sales Invoices' },
      { id: 'sales-returns', label: 'Sales Return / Credit Note' },
      { id: 'sales-quotations', label: 'Quotations / Estimates' },
      { id: 'crm-customers', label: 'Customers (CRM)' },
    ],
  },
  {
    id: 'purchases',
    label: 'Purchases & Suppliers',
    modules: [
      { id: 'purchase-invoice', label: 'Purchase Invoice' },
      { id: 'purchase-return', label: 'Purchase Return' },
      { id: 'suppliers', label: 'Suppliers' },
    ],
  },
  {
    id: 'finance',
    label: 'Finance & GST',
    modules: [
      { id: 'expenses', label: 'Expenses' },
      { id: 'gst-tax', label: 'GST & Tax' },
    ],
  },
  {
    id: 'reports',
    label: 'Reports',
    modules: [
      { id: 'reports-sales', label: 'Sales Reports' },
      { id: 'reports-purchase', label: 'Purchase Reports' },
      { id: 'reports-profit', label: 'Profit Reports' },
      { id: 'reports-balance', label: 'Balance Report' },
      { id: 'reports-stock', label: 'Stock Reports' },
      { id: 'reports-product-profit', label: 'Product-wise Profit' },
    ],
  },
  {
    id: 'employees',
    label: 'Employee Management',
    modules: [
      { id: 'hr-employee-details', label: 'Employee Details' },
      { id: 'hr-create-user', label: 'Create User' },
      { id: 'hr-user-document', label: 'User Document' },
    ],
  },
];

export const ALL_PERMISSION_MODULES = PERMISSION_GROUPS.flatMap((g) => g.modules);

const full = () => ({ create: true, edit: true, delete: true, view: true });
const viewOnly = () => ({ create: false, edit: false, delete: false, view: true });
const createView = () => ({ create: true, edit: false, delete: false, view: true });
const noDelete = () => ({ create: true, edit: true, delete: false, view: true });
const none = () => ({ create: false, edit: false, delete: false, view: false });

export function createEmptyPermissions() {
  const map = {};
  for (const mod of ALL_PERMISSION_MODULES) {
    map[mod.id] = none();
  }
  return map;
}

export function createFullPermissions() {
  const map = {};
  for (const mod of ALL_PERMISSION_MODULES) {
    map[mod.id] = full();
  }
  return map;
}

export function getDefaultPermissionsForRole(role = 'Staff') {
  const map = createEmptyPermissions();

  if (role === 'Staff') {
    map['inventory-products'] = viewOnly();
    map['inventory-low-stock'] = viewOnly();
    map['sales-pos'] = noDelete();
    map['sales-invoices'] = createView();
    map['sales-returns'] = createView();
    map['sales-quotations'] = noDelete();
    map['crm-customers'] = noDelete();
    map['expenses'] = createView();
    return map;
  }

  if (role === 'Accountant') {
    map['inventory-products'] = viewOnly();
    map['inventory-stock-entry'] = noDelete();
    map['inventory-categories'] = viewOnly();
    map['inventory-low-stock'] = viewOnly();
    map['sales-invoices'] = viewOnly();
    map['sales-returns'] = viewOnly();
    map['sales-quotations'] = viewOnly();
    map['purchase-invoice'] = full();
    map['purchase-return'] = full();
    map['suppliers'] = full();
    map['expenses'] = full();
    map['gst-tax'] = full();
    map['reports-sales'] = viewOnly();
    map['reports-purchase'] = viewOnly();
    map['reports-profit'] = viewOnly();
    map['reports-balance'] = viewOnly();
    map['reports-stock'] = viewOnly();
    map['reports-product-profit'] = viewOnly();
    return map;
  }

  if (role === 'HR') {
    map['expenses'] = viewOnly();
    map['reports-balance'] = viewOnly();
    map['hr-employee-details'] = noDelete();
    map['hr-create-user'] = createView();
    map['hr-user-document'] = noDelete();
    return map;
  }

  return map;
}

export function normalizePermissions(permissions, fallbackRole = 'Staff') {
  const base = permissions && typeof permissions === 'object'
    ? permissions
    : getDefaultPermissionsForRole(fallbackRole);
  const normalized = {};
  for (const mod of ALL_PERMISSION_MODULES) {
    const entry = base[mod.id] || {};
    normalized[mod.id] = {
      create: Boolean(entry.create),
      edit: Boolean(entry.edit),
      delete: Boolean(entry.delete),
      view: Boolean(entry.view),
    };
  }
  return normalized;
}

export function isModuleEnabled(modulePerm) {
  if (!modulePerm) return false;
  return Boolean(
    modulePerm.create || modulePerm.edit || modulePerm.delete || modulePerm.view
  );
}

export function countEnabledPermissions(permissions) {
  const normalized = normalizePermissions(permissions);
  let enabledModules = 0;
  let enabledActions = 0;
  const totalModules = ALL_PERMISSION_MODULES.length;
  const totalActions = totalModules * PERMISSION_ACTIONS.length;

  for (const mod of ALL_PERMISSION_MODULES) {
    const p = normalized[mod.id];
    if (isModuleEnabled(p)) enabledModules += 1;
    for (const act of PERMISSION_ACTIONS) {
      if (p[act.key]) enabledActions += 1;
    }
  }

  return { enabledModules, totalModules, enabledActions, totalActions };
}

export function getGroupStats(group, permissions) {
  let enabledModules = 0;
  let enabledActions = 0;
  const totalModules = group.modules.length;
  const totalActions = totalModules * PERMISSION_ACTIONS.length;

  for (const mod of group.modules) {
    const p = permissions?.[mod.id] || {};
    if (isModuleEnabled(p)) enabledModules += 1;
    for (const act of PERMISSION_ACTIONS) {
      if (p[act.key]) enabledActions += 1;
    }
  }

  return { enabledModules, totalModules, enabledActions, totalActions };
}
