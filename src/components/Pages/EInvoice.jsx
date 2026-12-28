import { QrCode } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function EInvoice() {
  const { salesBills, filterByBranch, getBranchName } = useErp();
  const rows = filterByBranch(salesBills)
    .filter((b) => b.customerGstin)
    .map((b, i) => ({
      ...b,
      irn: `IRN9284A7C${1040 + i}SB2612`,
      ackNo: `112600984${210 + i}`,
      eInvStatus: 'Verified',
    }));

  return (
    <SimplePage
      moduleName="GST & Tax Management"
      title="E-Invoice"
      subtitle="IRN generation and NIC E-Invoice portal acknowledgement status for B2B bills"
      exportName="e-invoices.csv"
      kpis={[{ label: 'Generated IRNs', value: rows.length, icon: QrCode }]}
      columns={[
        { key: 'id', label: 'Invoice #' },
        { key: 'irn', label: 'IRN Number' },
        { key: 'ackNo', label: 'Ack No' },
        { key: 'customerName', label: 'Customer' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'totalAmount', label: 'Invoice Total', numeric: true, render: (r) => formatINR(r.totalAmount) },
        { key: 'eInvStatus', label: 'IRP Status', render: (r) => <StatusBadge status={r.eInvStatus} /> },
      ]}
      rows={rows}
    />
  );
}
