import { useState } from 'react';
import { ArrowDownLeft } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';

export default function ReceiptVoucher() {
  const { ledgerEntries, addLedgerEntry, filterByBranch, getBranchName } = useErp();
  const [account, setAccount] = useState('');
  const [mode, setMode] = useState('UPI');
  const [amount, setAmount] = useState(15000);
  const [notice, setNotice] = useState('');

  const rows = filterByBranch(ledgerEntries).filter((e) => e.type === 'Receipt');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!account.trim()) return;
    const entry = addLedgerEntry({
      type: 'Receipt',
      account: account.trim(),
      mode,
      debit: 0,
      credit: Number(amount),
      narration: `Receipt collected via ${mode}`,
    });
    setNotice(`Receipt voucher ${entry.voucherNo} saved.`);
    setAccount('');
  };

  return (
    <SimplePage
      moduleName="Accounts & Finance"
      title="Receipt Voucher"
      subtitle="Log customer collections and incoming settlements"
      exportName="receipt-vouchers.csv"
      kpis={[
        { label: 'Receipt Vouchers', value: rows.length, icon: ArrowDownLeft },
        { label: 'Total Collected', value: formatINR(rows.reduce((s, r) => s + r.credit, 0)) },
      ]}
      topSection={
        <div className="pos-card">
          <div className="card-header">
            <div className="card-title">New Receipt Voucher</div>
          </div>
          {notice && <div className="alert-banner" style={{ marginBottom: '12px' }}>{notice}</div>}
          <form onSubmit={handleSubmit} className="form-grid">
            <div>
              <label className="pos-label">Received From</label>
              <input className="pos-input" value={account} onChange={(e) => setAccount(e.target.value)} placeholder="Customer or Party name" required />
            </div>
            <div>
              <label className="pos-label">Mode</label>
              <select className="pos-select" value={mode} onChange={(e) => setMode(e.target.value)}>
                <option value="UPI">UPI</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Card">Card</option>
                <option value="Cash">Cash</option>
              </select>
            </div>
            <div>
              <label className="pos-label">Amount (₹)</label>
              <input type="number" min="1" className="pos-input" value={amount} onChange={(e) => setAmount(e.target.value)} />
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end' }}>
              <button type="submit" className="pos-btn pos-btn-primary">Save Receipt</button>
            </div>
          </form>
        </div>
      }
      columns={[
        { key: 'voucherNo', label: 'Receipt #' },
        { key: 'date', label: 'Date' },
        { key: 'account', label: 'Received From' },
        { key: 'mode', label: 'Mode' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'credit', label: 'Amount', numeric: true, render: (r) => formatINR(r.credit) },
        { key: 'narration', label: 'Narration' },
      ]}
      rows={rows}
    />
  );
}
