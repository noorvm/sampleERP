import { FileText } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function SalarySlip() {
  const { employees, filterByBranch, getBranchName, selectedMonth } = useErp();
  const rows = filterByBranch(employees).map((e, i) => ({
    id: `SLIP-${selectedMonth.replace('-', '')}-${100 + i}`,
    empId: e.id,
    name: e.name,
    branchId: e.branchId,
    month: selectedMonth,
    netPay: e.basicSalary + e.allowances - Math.round(e.basicSalary * 0.06),
    status: 'Paid',
  }));

  return (
    <SimplePage
      moduleName="Employee Management"
      title="Salary Slip"
      subtitle={`Printable monthly employee payslips for ${selectedMonth}`}
      exportName={`salary-slips-${selectedMonth}.csv`}
      kpis={[{ label: 'Generated Slips', value: rows.length, icon: FileText }]}
      columns={[
        { key: 'id', label: 'Payslip #' },
        { key: 'empId', label: 'Emp ID' },
        { key: 'name', label: 'Employee' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'month', label: 'Pay Period' },
        { key: 'netPay', label: 'Net Paid', numeric: true, render: (r) => formatINR(r.netPay) },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
    />
  );
}
