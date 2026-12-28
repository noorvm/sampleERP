import { useState } from 'react';
import { Sliders } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import { sortByPaymentStatus, sortByStockStatus } from '../../utils/statusSort';
import SimplePage from '../common/SimplePage';

export default function CustomReportBuilder() {
  const { salesBills, purchases, products, customers, filterByBranch } = useErp();
  const [dataset, setDataset] = useState('sales');

  const datasets = {
    sales: {
      columns: [
        { key: 'id', label: 'Invoice #' },
        { key: 'date', label: 'Date' },
        { key: 'customerName', label: 'Customer' },
        { key: 'totalAmount', label: 'Amount', numeric: true, render: (r) => formatINR(r.totalAmount) },
      ],
      rows: sortByPaymentStatus(filterByBranch(salesBills)),
    },
    purchases: {
      columns: [
        { key: 'invoiceNo', label: 'Bill #' },
        { key: 'date', label: 'Date' },
        { key: 'vendorName', label: 'Supplier' },
        { key: 'totalAmount', label: 'Amount', numeric: true, render: (r) => formatINR(r.totalAmount) },
      ],
      rows: filterByBranch(purchases),
    },
    inventory: {
      columns: [
        { key: 'id', label: 'SKU' },
        { key: 'name', label: 'Product' },
        { key: 'qty', label: 'Qty', numeric: true },
        { key: 'sellPrice', label: 'Rate', numeric: true, render: (r) => formatINR(r.sellPrice) },
      ],
      rows: sortByStockStatus(filterByBranch(products)),
    },
    customers: {
      columns: [
        { key: 'name', label: 'Customer' },
        { key: 'customerType', label: 'Type' },
        { key: 'phone', label: 'Phone' },
        { key: 'outstanding', label: 'Balance', numeric: true, render: (r) => formatINR(r.outstanding) },
      ],
      rows: filterByBranch(customers),
    },
  };

  const current = datasets[dataset];

  return (
    <SimplePage
      moduleName="Reports & Analytics"
      title="Custom Report Builder"
      subtitle="Choose a live ERP dataset to inspect, filter, print, or export as CSV"
      exportName={`custom-${dataset}-report.csv`}
      kpis={[{ label: 'Selected Rows', value: current.rows.length, icon: Sliders }]}
      topSection={
        <div className="pos-card">
          <div className="card-header">
            <div className="card-title">Select Report Dataset</div>
          </div>
          <div className="toolbar-row">
            {[
              { id: 'sales', label: 'Sales Invoices' },
              { id: 'purchases', label: 'Purchase Bills' },
              { id: 'inventory', label: 'Inventory Catalog' },
              { id: 'customers', label: 'Customer Accounts' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={`pos-btn pos-btn-sm ${dataset === opt.id ? 'pos-btn-primary' : 'pos-btn-outline'}`}
                onClick={() => setDataset(opt.id)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      }
      columns={current.columns}
      rows={current.rows}
    />
  );
}
