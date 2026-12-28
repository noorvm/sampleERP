import { BadgeCheck } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';

export default function DesignationManagement() {
  const { employees, filterByBranch } = useErp();
  const rows = filterByBranch(employees).map((e) => ({
    id: e.id,
    designation: e.designation,
    department: e.department,
    role: e.role,
    basePay: e.basicSalary,
  }));

  return (
    <SimplePage
      moduleName="Employee Management"
      title="Designation Management"
      subtitle="Organizational designations, role tiers, and base pay bands"
      exportName="designations.csv"
      kpis={[{ label: 'Designations Mapped', value: rows.length, icon: BadgeCheck }]}
      columns={[
        { key: 'designation', label: 'Designation' },
        { key: 'department', label: 'Department' },
        { key: 'role', label: 'System Role' },
        { key: 'basePay', label: 'Base Salary', numeric: true, render: (r) => formatINR(r.basePay) },
      ]}
      rows={rows}
    />
  );
}
