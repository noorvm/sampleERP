const BADGE_CLASS = {
  Approved: 'badge-success',
  Paid: 'badge-success',
  Active: 'badge-success',
  Present: 'badge-success',
  'In Stock': 'badge-success',
  Filed: 'badge-success',
  Matched: 'badge-success',
  Completed: 'badge-success',
  Verified: 'badge-success',
  Pending: 'badge-amber',
  Partial: 'badge-amber',
  'Low Stock': 'badge-amber',
  Late: 'badge-amber',
  Due: 'badge-amber',
  Unpaid: 'badge-danger',
  Rejected: 'badge-danger',
  'Out of Stock': 'badge-danger',
  Overdue: 'badge-danger',
  Mismatch: 'badge-danger',
  Absent: 'badge-danger',
};

export default function StatusBadge({ status }) {
  const cls = BADGE_CLASS[status] || 'badge-slate';
  return <span className={`pos-badge ${cls}`}>{status}</span>;
}
