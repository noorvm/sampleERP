import { Star } from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function EmployeePerformance() {
  const { employees, filterByBranch, getBranchName } = useErp();
  const rows = filterByBranch(employees).map((e, i) => ({
    id: e.id,
    name: e.name,
    designation: e.designation,
    branchId: e.branchId,
    attendanceScore: `${95 + (i % 5)}%`,
    rating: (4.3 + (i % 6) * 0.1).toFixed(1),
    reviewStatus: 'Completed',
  }));

  return (
    <SimplePage
      moduleName="Employee Management"
      title="Employee Performance"
      subtitle="Quarterly appraisal ratings, attendance score, and KPI completion"
      exportName="employee-performance.csv"
      kpis={[{ label: 'Reviewed Employees', value: rows.length, icon: Star }]}
      columns={[
        { key: 'id', label: 'Emp ID' },
        { key: 'name', label: 'Employee' },
        { key: 'designation', label: 'Designation' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'attendanceScore', label: 'Punctuality' },
        { key: 'rating', label: 'Score (/5)' },
        { key: 'reviewStatus', label: 'Review', render: (r) => <StatusBadge status={r.reviewStatus} /> },
      ]}
      rows={rows}
    />
  );
}
