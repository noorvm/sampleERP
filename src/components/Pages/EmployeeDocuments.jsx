import { FolderOpen } from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function EmployeeDocuments() {
  const { employees, filterByBranch, getBranchName } = useErp();
  const rows = filterByBranch(employees).map((e) => ({
    id: e.id,
    name: e.name,
    branchId: e.branchId,
    aadhaarPan: 'Verified',
    offerLetter: 'Signed PDF',
    bankPassbook: 'On File',
    status: 'Verified',
  }));

  return (
    <SimplePage
      moduleName="Employee Management"
      title="Employee Documents"
      subtitle="KYC, appointment letters, and bank verification records"
      exportName="employee-documents.csv"
      kpis={[{ label: 'Document Files', value: rows.length, icon: FolderOpen }]}
      columns={[
        { key: 'id', label: 'Emp ID' },
        { key: 'name', label: 'Employee' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'aadhaarPan', label: 'ID / PAN KYC' },
        { key: 'offerLetter', label: 'Appointment' },
        { key: 'bankPassbook', label: 'Bank Proof' },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
    />
  );
}
