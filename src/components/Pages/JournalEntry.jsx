import { useState } from 'react';
import { FilePlus } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';

export default function JournalEntry() {
  const { ledgerEntries, addLedgerEntry, filterByBranch, getBranchName } = useErp();
  const [account, setAccount] = useState('');
  const [amount, setAmount] = useState(5000);
  const [narration, setNarration] = useState('');
  const [notice, setNotice] = useState('');

  const rows = filterByBranch(ledgerEntries).filter((e) => e.type === 'Journal');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!account.trim()) return;
    const entry = addLedgerEntry({
      type: 'Journal',
      account: account.trim(),
      mode: 'Journal',
      debit: Number(amount),
      credit: Number(amount),
      narration: narration.trim() || 'Manual journal adjustment',
    });
    setNotice(`Journal voucher ${entry.voucherNo} posted.`);
    setAccount('');
    setNarration('');
  };

  return (
    <SimplePage
      moduleName="Accounts & Finance"
      title="Journal Entry"
      subtitle="Post non-cash adjustments, accruals, and depreciation journals"
      exportName="journal-entries.csv"
      kpis={[{ label: 'Journal Vouchers', value: rows.length, icon: FilePlus }]}
      topSection={
        <div className="pos-card">
          <div className="card-header">
            <div className="card-title">Create Journal Entry</div>
          </div>
          {notice && <div className="alert-banner" style={{ marginBottom: '12px' }}>{notice}</div>}
          <form onSubmit={handleSubmit} className="form-grid">
            <div>
              <label className="pos-label">Ledger Account</label>
              <input className="pos-input" value={account} onChange={(e) => setAccount(e.target.value)} placeholder="e.g. Office Equipment Depreciation" required />
            </div>
            <div>
              <label className="pos-label">Amount (₹)</label>
              <input type="number" min="1" className="pos-input" value={amount} onChange={(e) => setAmount(e.target.value)} />
            </div>
            <div>
              <label className="pos-label">Narration</label>
              <input className="pos-input" value={narration} onChange={(e) => setNarration(e.target.value)} placeholder="Journal remarks" />
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end' }}>
              <button type="submit" className="pos-btn pos-btn-primary">Post Journal</button>
            </div>
          </form>
        </div>
      }
      columns={[
        { key: 'voucherNo', label: 'Journal #' },
        { key: 'date', label: 'Date' },
        { key: 'account', label: 'Account' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'debit', label: 'Debit', numeric: true, render: (r) => formatINR(r.debit) },
        { key: 'credit', label: 'Credit', numeric: true, render: (r) => formatINR(r.credit) },
        { key: 'narration', label: 'Narration' },
      ]}
      rows={rows}
    />
  );
}
