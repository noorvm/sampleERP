import { Download } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage, { exportCsv } from '../common/SimplePage';

export default function ExcelPdfExport() {
  const { salesBills, purchases, products, customers, employees } = useErp();

  const bundles = [
    { id: 'EXP-1', name: 'Sales & GST Invoices', records: salesBills.length, value: formatINR(salesBills.reduce((s, r) => s + r.totalAmount, 0)), action: () => exportCsv('sales-export.csv', [{ key: 'id', label: 'Invoice' }, { key: 'date', label: 'Date' }, { key: 'customerName', label: 'Customer' }, { key: 'totalAmount', label: 'Total' }], salesBills) },
    { id: 'EXP-2', name: 'Purchase Register', records: purchases.length, value: formatINR(purchases.reduce((s, r) => s + r.totalAmount, 0)), action: () => exportCsv('purchases-export.csv', [{ key: 'invoiceNo', label: 'Bill' }, { key: 'vendorName', label: 'Supplier' }, { key: 'totalAmount', label: 'Total' }], purchases) },
    { id: 'EXP-3', name: 'Inventory Catalog', records: products.length, value: formatINR(products.reduce((s, r) => s + r.purchasedPrice * r.qty, 0)), action: () => exportCsv('inventory-export.csv', [{ key: 'id', label: 'SKU' }, { key: 'name', label: 'Name' }, { key: 'qty', label: 'Qty' }], products) },
    { id: 'EXP-4', name: 'Customer Directory', records: customers.length, value: formatINR(customers.reduce((s, r) => s + r.outstanding, 0)), action: () => exportCsv('customers-export.csv', [{ key: 'name', label: 'Customer' }, { key: 'phone', label: 'Phone' }, { key: 'outstanding', label: 'Balance' }], customers) },
    { id: 'EXP-5', name: 'Employee Payroll Roster', records: employees.length, value: formatINR(employees.reduce((s, r) => s + r.basicSalary + r.allowances, 0)), action: () => exportCsv('employees-export.csv', [{ key: 'id', label: 'ID' }, { key: 'name', label: 'Name' }, { key: 'designation', label: 'Designation' }], employees) },
  ];

  return (
    <SimplePage
      moduleName="Reports & Analytics"
      title="Excel / PDF Export"
      subtitle="One-click CSV (Excel-compatible) downloads and print-ready PDF views"
      exportName="export-catalog.csv"
      kpis={[{ label: 'Available Exports', value: bundles.length, icon: Download }]}
      columns={[
        { key: 'name', label: 'Dataset' },
        { key: 'records', label: 'Records', numeric: true },
        { key: 'value', label: 'Summary Value', numeric: true },
        {
          key: 'download',
          label: 'Export',
          render: (r) => (
            <div style={{ display: 'flex', gap: '6px' }}>
              <button type="button" className="pos-btn pos-btn-primary pos-btn-sm" onClick={r.action}>
                Download CSV
              </button>
              <button type="button" className="pos-btn pos-btn-outline pos-btn-sm" onClick={() => window.print()}>
                Print PDF
              </button>
            </div>
          ),
        },
      ]}
      rows={bundles}
    />
  );
}
