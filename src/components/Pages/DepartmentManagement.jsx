import { Building } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';

export default function DepartmentManagement() {
  const { employees, filterByBranch } = useErp();
  const rows = Object.values(
    filterByBranch(employees).reduce((acc, e) => {
      if (!acc[e.department]) {
        acc[e.department] = { id: e.department, department: e.department, headcount: 0, monthlyCost: 0 };
      }
      acc[e.department].headcount += 1;
      acc[e.department].monthlyCost += e.basicSalary + e.allowances;
      return acc;
    }, {})
  );

  return (
    <SimplePage
      moduleName="Employee Management"
      title="Department Management"
      subtitle="Department-wise headcount and monthly payroll allocation"
      exportName="departments.csv"
      kpis={[{ label: 'Departments', value: rows.length, icon: Building }]}
      columns={[
        { key: 'department', label: 'Department' },
        { key: 'headcount', label: 'Headcount', numeric: true },
        { key: 'monthlyCost', label: 'Monthly Salary Cost', numeric: true, render: (r) => formatINR(r.monthlyCost) },
      ]}
      rows={rows}
    />
  );
}
