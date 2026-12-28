import { Barcode } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import { sortByStockStatus } from '../../utils/statusSort';
import SimplePage from '../common/SimplePage';

export default function BarcodeManagement() {
  const { products, filterByBranch, getBranchName } = useErp();
  const rows = sortByStockStatus(filterByBranch(products));

  return (
    <SimplePage
      moduleName="Inventory Management"
      title="Barcode Management"
      subtitle="EAN-13 / SKU barcode labels ready for POS thermal printing"
      exportName="barcodes.csv"
      kpis={[{ label: 'Barcoded SKUs', value: rows.length, icon: Barcode }]}
      columns={[
        { key: 'id', label: 'SKU' },
        { key: 'barcode', label: 'Barcode Number' },
        { key: 'name', label: 'Product Name' },
        { key: 'branchId', label: 'Branch', render: (r) => getBranchName(r.branchId) },
        { key: 'mrp', label: 'Label MRP', numeric: true, render: (r) => formatINR(r.mrp) },
        { key: 'qty', label: 'Stickers Needed', numeric: true },
      ]}
      rows={rows}
    />
  );
}
