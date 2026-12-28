import { Users } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function EmployeeReports() {
  const { employees, filterByBranch, getBranchName } = useErp();
  const rows = filterByBranch(employees).map((e) => ({
    ...e,
    gross: e.basicSalary + e.allowances,
  }));

  return (
    <SimplePage
      moduleName="Reports & Analytics"
      title="Employee Reports"
      subtitle="Workforce headcount, salary cost, and branch distribution"
      exportName="employee-report.csv"
      kpis={[
        { label: 'Employees', value: rows.length, icon: Users },
        { label: 'Monthly Payroll', value: formatINR(rows.reduce((s, r) => s + r.gross, 0)) },
      ]}
      columns={[
        { key: 'id', label: 'Emp ID' },
        { key: 'name', label: 'Name' },
        { key: 'role', label: 'Role' },
        { key: 'department', label: 'Department' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'gross', label: 'Monthly CTC', numeric: true, render: (r) => formatINR(r.gross) },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
    />
  );
}
