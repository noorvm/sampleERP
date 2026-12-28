import { LayoutGrid } from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';

export default function ModuleAccess() {
  const { userSettings, filterByBranch, getBranchName } = useErp();
  const rows = filterByBranch(userSettings);

  return (
    <SimplePage
      moduleName="User & Permission Management"
      title="Module Access"
      subtitle="ERP module visibility mapped per user account"
      exportName="module-access.csv"
      kpis={[{ label: 'Configured Accounts', value: rows.length, icon: LayoutGrid }]}
      columns={[
        { key: 'id', label: 'User ID' },
        { key: 'name', label: 'Name' },
        { key: 'role', label: 'Role' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'modules', label: 'Enabled Modules' },
      ]}
      rows={rows}
    />
  );
}
