import { CalendarOff } from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function LeaveManagement() {
  const { leaves, updateLeaveStatus, filterByBranch, getBranchName } = useErp();
  const rows = filterByBranch(leaves);

  return (
    <SimplePage
      moduleName="Employee Management"
      title="Leave Management"
      subtitle="Review and approve employee casual, sick, and earned leave applications"
      exportName="leave-requests.csv"
      kpis={[
        { label: 'Pending Leaves', value: rows.filter((r) => r.status === 'Pending').length, icon: CalendarOff },
        { label: 'Approved Leaves', value: rows.filter((r) => r.status === 'Approved').length },
      ]}
      columns={[
        { key: 'id', label: 'Req #' },
        { key: 'employeeName', label: 'Employee' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'leaveType', label: 'Leave Type' },
        { key: 'fromDate', label: 'From' },
        { key: 'toDate', label: 'To' },
        { key: 'days', label: 'Days', numeric: true },
        { key: 'reason', label: 'Reason' },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        {
          key: 'actions',
          label: 'Action',
          render: (r) =>
            r.status === 'Pending' ? (
              <div style={{ display: 'flex', gap: '6px' }}>
                <button type="button" className="pos-btn pos-btn-primary pos-btn-sm" onClick={() => updateLeaveStatus(r.id, 'Approved')}>
                  Approve
                </button>
                <button type="button" className="pos-btn pos-btn-danger pos-btn-sm" onClick={() => updateLeaveStatus(r.id, 'Rejected')}>
                  Reject
                </button>
              </div>
            ) : (
              <span style={{ color: '#64748b', fontSize: '12px' }}>Closed</span>
            ),
        },
      ]}
      rows={rows}
    />
  );
}
