import { FileCheck } from 'lucide-react';
import { formatINR } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function ChequeManagement() {
  const rows = [
    { id: 'CHQ-448102', date: '2026-12-11', party: 'Sreejith K (Payroll Incentive)', bank: 'Federal Bank', type: 'Issued', amount: 22500, status: 'Pending' },
    { id: 'CHQ-771204', date: '2026-12-09', party: 'Jithin George (Salary)', bank: 'HDFC Bank', type: 'Issued', amount: 23000, status: 'Pending' },
    { id: 'CHQ-190421', date: '2026-12-04', party: 'North Malabar Co-op Society', bank: 'SBI Kannur', type: 'Received', amount: 60000, status: 'Matched' },
  ];

  return (
    <SimplePage
      moduleName="Banking & Payments"
      title="Cheque Management"
      subtitle="Track issued and received post-dated or clearing cheques"
      exportName="cheque-register.csv"
      kpis={[{ label: 'Tracked Cheques', value: rows.length, icon: FileCheck }]}
      columns={[
        { key: 'id', label: 'Cheque #' },
        { key: 'date', label: 'Date' },
        { key: 'party', label: 'Party / Payee' },
        { key: 'bank', label: 'Bank' },
        { key: 'type', label: 'Type' },
        { key: 'amount', label: 'Amount', numeric: true, render: (r) => formatINR(r.amount) },
        { key: 'status', label: 'Clearing', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
    />
  );
}
