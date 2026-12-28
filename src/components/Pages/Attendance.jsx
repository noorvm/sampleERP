import { CalendarCheck } from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function Attendance() {
  const { attendance, filterByBranch, getBranchName } = useErp();
  const rows = filterByBranch(attendance);

  return (
    <SimplePage
      moduleName="Employee Management"
      title="Attendance"
      subtitle="Daily employee check-in, check-out, and working hours log"
      exportName="attendance.csv"
      kpis={[
        { label: 'Present', value: rows.filter((r) => r.status === 'Present').length, icon: CalendarCheck },
        { label: 'Late Check-ins', value: rows.filter((r) => r.status === 'Late').length },
      ]}
      columns={[
        { key: 'employeeId', label: 'Emp ID' },
        { key: 'name', label: 'Employee' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'date', label: 'Date' },
        { key: 'checkIn', label: 'Check In' },
        { key: 'checkOut', label: 'Check Out' },
        { key: 'hours', label: 'Hours' },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
      filterField="status"
      filterLabel="All Statuses"
      filterOptions={['Present', 'Late', 'Active']}
    />
  );
}
