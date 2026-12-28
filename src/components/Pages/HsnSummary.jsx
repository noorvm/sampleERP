import { Hash } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';

export default function HsnSummary() {
  const { products, filterByBranch } = useErp();
  const rows = Object.values(
    filterByBranch(products).reduce((acc, p) => {
      if (!acc[p.hsnCode]) {
        acc[p.hsnCode] = { id: p.hsnCode, hsn: p.hsnCode, description: p.category, uqc: p.unit, qty: 0, value: 0, gstPct: p.gstPct };
      }
      acc[p.hsnCode].qty += p.qty;
      acc[p.hsnCode].value += p.sellPrice * p.qty;
      return acc;
    }, {})
  );

  return (
    <SimplePage
      moduleName="GST & Tax Management"
      title="HSN Summary"
      subtitle="HSN-wise summary of goods value and GST rate classification"
      exportName="hsn-summary.csv"
      kpis={[{ label: 'Distinct HSN Codes', value: rows.length, icon: Hash }]}
      columns={[
        { key: 'hsn', label: 'HSN Code' },
        { key: 'description', label: 'Description' },
        { key: 'uqc', label: 'UQC' },
        { key: 'qty', label: 'Total Qty', numeric: true },
        { key: 'gstPct', label: 'GST %', render: (r) => `${r.gstPct}%` },
        { key: 'value', label: 'Taxable Stock Value', numeric: true, render: (r) => formatINR(r.value) },
      ]}
      rows={rows}
    />
  );
}
