import { MapPin } from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';

export default function BranchAddress() {
  const { branches } = useErp();

  return (
    <SimplePage
      moduleName="Branch Management"
      title="Branch Address"
      subtitle="Registered showroom street addresses, pincodes, and contact numbers"
      exportName="branch-addresses.csv"
      kpis={[{ label: 'Locations', value: branches.length, icon: MapPin }]}
      columns={[
        { key: 'branchCode', label: 'Code' },
        { key: 'name', label: 'Branch Name' },
        { key: 'address', label: 'Full Address' },
        { key: 'city', label: 'City' },
        { key: 'state', label: 'State' },
        { key: 'pincode', label: 'Pincode' },
        { key: 'phone', label: 'Phone' },
      ]}
      rows={branches}
    />
  );
}
