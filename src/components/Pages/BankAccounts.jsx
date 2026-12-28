import { Landmark } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function BankAccounts() {
  const { branches } = useErp();
  const rows = branches.map((b, i) => ({
    id: b.id,
    bankName: b.bankName,
    branchName: b.name,
    accountNumber: b.accountNumber,
    ifscCode: b.ifscCode,
    balance: 420000 + i * 95000,
    status: 'Active',
  }));

  return (
    <SimplePage
      moduleName="Banking & Payments"
      title="Bank Accounts"
      subtitle="Corporate current accounts and IFSC details linked to each branch"
      exportName="bank-accounts.csv"
      kpis={[
        { label: 'Linked Bank Accounts', value: rows.length, icon: Landmark },
        { label: 'Combined Bank Balance', value: formatINR(rows.reduce((s, r) => s + r.balance, 0)) },
      ]}
      columns={[
        { key: 'bankName', label: 'Bank Name' },
        { key: 'branchName', label: 'ERP Branch' },
        { key: 'accountNumber', label: 'Account Number' },
        { key: 'ifscCode', label: 'IFSC Code' },
        { key: 'balance', label: 'Balance', numeric: true, render: (r) => formatINR(r.balance) },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
    />
  );
}
