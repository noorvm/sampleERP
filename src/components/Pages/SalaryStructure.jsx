import { Layers } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';

export default function SalaryStructure() {
  const { employees, filterByBranch } = useErp();
  const rows = filterByBranch(employees).map((e) => ({
    ...e,
    hra: Math.round(e.allowances * 0.6),
    conveyance: Math.round(e.allowances * 0.4),
    ctc: e.basicSalary + e.allowances,
  }));

  return (
    <SimplePage
      moduleName="Employee Management"
      title="Salary Structure"
      subtitle="Earnings breakdown: Basic Pay, HRA, Conveyance, and Monthly CTC"
      exportName="salary-structure.csv"
      kpis={[{ label: 'Salary Templates', value: rows.length, icon: Layers }]}
      columns={[
        { key: 'id', label: 'Emp ID' },
        { key: 'name', label: 'Employee' },
        { key: 'designation', label: 'Designation' },
        { key: 'basicSalary', label: 'Basic', numeric: true, render: (r) => formatINR(r.basicSalary) },
        { key: 'hra', label: 'HRA', numeric: true, render: (r) => formatINR(r.hra) },
        { key: 'conveyance', label: 'Conveyance', numeric: true, render: (r) => formatINR(r.conveyance) },
        { key: 'ctc', label: 'Gross CTC', numeric: true, render: (r) => formatINR(r.ctc) },
      ]}
      rows={rows}
    />
  );
}
