import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';

export default function PaymentVoucher() {
  const { ledgerEntries, addLedgerEntry, filterByBranch, getBranchName } = useErp();
  const [account, setAccount] = useState('');
  const [mode, setMode] = useState('Bank Transfer');
  const [amount, setAmount] = useState(10000);
  const [notice, setNotice] = useState('');

  const rows = filterByBranch(ledgerEntries).filter((e) => e.type === 'Payment');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!account.trim()) return;
    const entry = addLedgerEntry({
      type: 'Payment',
      account: account.trim(),
      mode,
      debit: Number(amount),
      credit: 0,
      narration: `Payment via ${mode}`,
    });
    setNotice(`Payment voucher ${entry.voucherNo} recorded.`);
    setAccount('');
  };

  return (
    <SimplePage
      moduleName="Accounts & Finance"
      title="Payment Voucher"
      subtitle="Record vendor payments, utility bills, and direct disbursements"
      exportName="payment-vouchers.csv"
      kpis={[
        { label: 'Payment Vouchers', value: rows.length, icon: ArrowUpRight },
        { label: 'Total Paid', value: formatINR(rows.reduce((s, r) => s + r.debit, 0)) },
      ]}
      topSection={
        <div className="pos-card">
          <div className="card-header">
            <div className="card-title">New Payment Voucher</div>
          </div>
          {notice && <div className="alert-banner" style={{ marginBottom: '12px' }}>{notice}</div>}
          <form onSubmit={handleSubmit} className="form-grid">
            <div>
              <label className="pos-label">Paid To (Account / Party)</label>
              <input className="pos-input" value={account} onChange={(e) => setAccount(e.target.value)} placeholder="e.g. Malabar Tech Distributors" required />
            </div>
            <div>
              <label className="pos-label">Payment Mode</label>
              <select className="pos-select" value={mode} onChange={(e) => setMode(e.target.value)}>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="UPI">UPI</option>
                <option value="Cash">Cash</option>
                <option value="Cheque">Cheque</option>
              </select>
            </div>
            <div>
              <label className="pos-label">Amount (₹)</label>
              <input type="number" min="1" className="pos-input" value={amount} onChange={(e) => setAmount(e.target.value)} />
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end' }}>
              <button type="submit" className="pos-btn pos-btn-primary">Issue Payment</button>
            </div>
          </form>
        </div>
      }
      columns={[
        { key: 'voucherNo', label: 'Voucher #' },
        { key: 'date', label: 'Date' },
        { key: 'account', label: 'Paid To' },
        { key: 'mode', label: 'Mode' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'debit', label: 'Amount', numeric: true, render: (r) => formatINR(r.debit) },
        { key: 'narration', label: 'Narration' },
      ]}
      rows={rows}
    />
  );
}
