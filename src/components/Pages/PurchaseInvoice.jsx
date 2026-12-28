import { useNavigate } from 'react-router-dom';
import { FileText, Plus } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import { sortByPaymentStatus } from '../../utils/statusSort';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function PurchaseInvoice() {
  const navigate = useNavigate();
  const { purchases } = useErp();
  const rows = sortByPaymentStatus(
    purchases.map((r) => ({
      ...r,
      paymentStatus: r.paidAmount >= r.totalAmount ? 'Paid' : r.paidAmount > 0 ? 'Partial' : 'Unpaid',
    }))
  );

  const totalTaxable = rows.reduce((s, r) => s + r.taxableAmount, 0);
  const totalTax = rows.reduce((s, r) => s + r.taxAmount, 0);
  const totalPaid = rows.reduce((s, r) => s + r.paidAmount, 0);

  return (
    <SimplePage
      moduleName="Purchase Management"
      title="Purchase Invoice"
      subtitle="Supplier tax invoices with GST breakup and settlement status"
      exportName="purchase-invoices.csv"
      headerActions={
        <button
          type="button"
          className="pos-btn pos-btn-primary pos-btn-sm"
          onClick={() => navigate('/purchase/entry')}
        >
          <Plus size={14} />
          <span>New Product Entry</span>
        </button>
      }
      kpis={[
        { label: 'Invoices Count', value: rows.length, icon: FileText },
        { label: 'Taxable Value', value: formatINR(totalTaxable) },
        { label: 'Input GST', value: formatINR(totalTax) },
        { label: 'Total Paid', value: formatINR(totalPaid) },
      ]}
      columns={[
        { key: 'invoiceNo', label: 'Invoice No' },
        { key: 'date', label: 'Invoice Date' },
        { key: 'vendorName', label: 'Supplier' },
        { key: 'vendorGstin', label: 'Supplier GSTIN' },
        { key: 'taxableAmount', label: 'Taxable', numeric: true, render: (r) => formatINR(r.taxableAmount) },
        { key: 'taxAmount', label: 'GST', numeric: true, render: (r) => formatINR(r.taxAmount) },
        { key: 'totalAmount', label: 'Invoice Total', numeric: true, render: (r) => formatINR(r.totalAmount) },
        { key: 'paymentMode', label: 'Mode' },
        {
          key: 'status',
          label: 'Payment',
          render: (r) => (
            <StatusBadge
              status={r.paymentStatus || (r.paidAmount >= r.totalAmount ? 'Paid' : r.paidAmount > 0 ? 'Partial' : 'Unpaid')}
            />
          ),
        },
      ]}
      rows={rows}
      searchKeys={['invoiceNo', 'vendorName', 'vendorGstin', 'productName']}
    />
  );
}
