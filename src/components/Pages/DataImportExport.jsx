import { Download } from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import SimplePage, { exportCsv } from '../common/SimplePage';

export default function DataImportExport() {
  const { products, customers, suppliers, salesBills } = useErp();
  const rows = [
    { id: 'IE-1', entity: 'Products & Inventory', count: products.length, action: () => exportCsv('products-backup.csv', [{ key: 'id', label: 'SKU' }, { key: 'name', label: 'Name' }, { key: 'qty', label: 'Qty' }], products) },
    { id: 'IE-2', entity: 'Customers', count: customers.length, action: () => exportCsv('customers-backup.csv', [{ key: 'id', label: 'ID' }, { key: 'name', label: 'Name' }, { key: 'phone', label: 'Phone' }], customers) },
    { id: 'IE-3', entity: 'Suppliers', count: suppliers.length, action: () => exportCsv('suppliers-backup.csv', [{ key: 'id', label: 'ID' }, { key: 'name', label: 'Name' }, { key: 'gstin', label: 'GSTIN' }], suppliers) },
    { id: 'IE-4', entity: 'Sales Invoices', count: salesBills.length, action: () => exportCsv('sales-backup.csv', [{ key: 'id', label: 'Invoice' }, { key: 'customerName', label: 'Customer' }, { key: 'totalAmount', label: 'Total' }], salesBills) },
  ];

  return (
    <SimplePage
      moduleName="Settings & Configuration"
      title="Data Import / Export"
      subtitle="Export structured CSV datasets for migration, audit, or backup"
      kpis={[{ label: 'Exportable Modules', value: rows.length, icon: Download }]}
      columns={[
        { key: 'entity', label: 'ERP Entity' },
        { key: 'count', label: 'Records', numeric: true },
        {
          key: 'export',
          label: 'Action',
          render: (r) => (
            <button type="button" className="pos-btn pos-btn-primary pos-btn-sm" onClick={r.action}>
              Export CSV
            </button>
          ),
        },
      ]}
      rows={rows}
    />
  );
}
