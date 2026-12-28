import { Fingerprint } from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function BiometricAttendance() {
  const { attendance, filterByBranch, getBranchName } = useErp();
  const rows = filterByBranch(attendance);

  return (
    <SimplePage
      moduleName="Employee Management"
      title="Biometric Attendance"
      subtitle="Biometric terminal punch sync logs across branch attendance devices"
      exportName="biometric-attendance.csv"
      kpis={[{ label: 'Synced Punches', value: rows.length, icon: Fingerprint }]}
      columns={[
        { key: 'device', label: 'Device ID' },
        { key: 'employeeId', label: 'Emp ID' },
        { key: 'name', label: 'Employee' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'checkIn', label: 'First Punch' },
        { key: 'checkOut', label: 'Last Punch' },
        { key: 'status', label: 'Sync Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
    />
  );
}
