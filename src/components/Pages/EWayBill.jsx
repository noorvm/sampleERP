import { Truck } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';
import StatusBadge from '../common/StatusBadge';

export default function EWayBill() {
  const { salesBills, filterByBranch } = useErp();
  const rows = filterByBranch(salesBills)
    .filter((b) => b.totalAmount >= 30000)
    .map((b, i) => ({
      id: `EWB-321004${810 + i}`,
      invoiceNo: b.id,
      date: b.date,
      party: b.customerName,
      vehicleNo: `KL-11-BS-${4120 + i}`,
      distance: `${45 + i * 35} km`,
      value: b.totalAmount,
      status: 'Active',
    }));

  return (
    <SimplePage
      moduleName="GST & Tax Management"
      title="E-Way Bill"
      subtitle="Inter-state and intra-state consignment movement E-Way Bills"
      exportName="e-way-bills.csv"
      kpis={[{ label: 'Active E-Way Bills', value: rows.length, icon: Truck }]}
      columns={[
        { key: 'id', label: 'E-Way Bill #' },
        { key: 'invoiceNo', label: 'Invoice #' },
        { key: 'date', label: 'Date' },
        { key: 'party', label: 'Consignee' },
        { key: 'vehicleNo', label: 'Vehicle No' },
        { key: 'distance', label: 'Distance' },
        { key: 'value', label: 'Consignment Value', numeric: true, render: (r) => formatINR(r.value) },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={rows}
    />
  );
}
