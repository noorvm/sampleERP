import { FileSpreadsheet } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import { sortByPaymentStatus } from '../../utils/statusSort';
import SimplePage from '../common/SimplePage';

export default function Gstr1Reports() {
  const { salesBills, filterByBranch, getBranchName, selectedMonth } = useErp();
  const rows = sortByPaymentStatus(filterByBranch(salesBills)).map((b) => ({
    ...b,
    supplyType: b.customerGstin ? 'B2B' : 'B2C',
  }));

  return (
    <SimplePage
      moduleName="GST & Tax Management"
      title="GSTR-1 Reports"
      subtitle={`Outward supplies statement for filing period ${selectedMonth}`}
      exportName={`gstr1-${selectedMonth}.csv`}
      kpis={[
        { label: 'B2B / B2C Invoices', value: rows.length, icon: FileSpreadsheet },
        { label: 'Taxable Value', value: formatINR(rows.reduce((s, r) => s + r.subtotal, 0)) },
        { label: 'Output GST', value: formatINR(rows.reduce((s, r) => s + r.gstAmount, 0)) },
      ]}
      columns={[
        { key: 'id', label: 'Invoice #' },
        { key: 'date', label: 'Date' },
        { key: 'supplyType', label: 'Supply' },
        { key: 'customerName', label: 'Receiver Name' },
        { key: 'customerGstin', label: 'Receiver GSTIN' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'subtotal', label: 'Taxable', numeric: true, render: (r) => formatINR(r.subtotal) },
        { key: 'gstAmount', label: 'Tax Amount', numeric: true, render: (r) => formatINR(r.gstAmount) },
      ]}
      rows={rows}
    />
  );
}
