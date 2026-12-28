import { Wallet } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function Payroll() {
  const { employees, filterByBranch, getBranchName, selectedMonth } = useErp();
  const rows = filterByBranch(employees).map((e) => {
    const gross = e.basicSalary + e.allowances;
    const pfDeduction = Math.round(e.basicSalary * 0.06);
    return {
      ...e,
      gross,
      deductions: pfDeduction,
      netPay: gross - pfDeduction,
      payStatus: 'Paid',
    };
  });

  return (
    <SimplePage
      moduleName="Employee Management"
      title="Payroll"
      subtitle={`Monthly payroll calculation and net disbursement for ${selectedMonth}`}
      exportName={`payroll-${selectedMonth}.csv`}
      kpis={[
        { label: 'Employees', value: rows.length, icon: Wallet },
        { label: 'Gross Payroll', value: formatINR(rows.reduce((s, r) => s + r.gross, 0)) },
        { label: 'Net Payable', value: formatINR(rows.reduce((s, r) => s + r.netPay, 0)) },
      ]}
      columns={[
        { key: 'id', label: 'Emp ID' },
        { key: 'name', label: 'Employee' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'basicSalary', label: 'Basic', numeric: true, render: (r) => formatINR(r.basicSalary) },
        { key: 'allowances', label: 'Allowances', numeric: true, render: (r) => formatINR(r.allowances) },
        { key: 'deductions', label: 'PF / Ded.', numeric: true, render: (r) => formatINR(r.deductions) },
        { key: 'netPay', label: 'Net Pay', numeric: true, render: (r) => formatINR(r.netPay) },
        { key: 'payStatus', label: 'Status', render: (r) => <StatusBadge status={r.payStatus} /> },
      ]}
      rows={rows}
    />
  );
}
