import { UserMinus } from 'lucide-react';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function ResignationExit() {
  const rows = [
    { id: 'EXT-101', empId: 'EMP-1013', name: 'Deepak Nair', branch: 'Main Store', resignationDate: '2026-12-01', lastWorkingDay: '2026-12-31', settlement: 'Pending', status: 'Pending' },
  ];

  return (
    <SimplePage
      moduleName="Employee Management"
      title="Resignation & Exit"
      subtitle="Notice period tracking, asset handover, and full & final settlement"
      exportName="resignation-exit.csv"
      kpis={[{ label: 'Active Exit Cases', value: rows.length, icon: UserMinus }]}
      columns={[
        { key: 'id', label: 'Exit #' },
        { key: 'empId', label: 'Emp ID' },
        { key: 'name', label: 'Employee' },
        { key: 'branch', label: 'Branch' },
        { key: 'resignationDate', label: 'Resigned On' },
        { key: 'lastWorkingDay', label: 'Last Working Day' },
        { key: 'settlement', label: 'F&F Settlement' },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
    />
  );
}
