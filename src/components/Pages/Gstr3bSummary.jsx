import { Receipt } from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';

export default function Gstr3bSummary() {
  const { salesBills, purchases, filterByBranch, selectedMonth } = useErp();
  const sales = filterByBranch(salesBills);
  const purch = filterByBranch(purchases);

  const outTaxable = sales.reduce((s, b) => s + b.subtotal, 0);
  const outCgst = sales.reduce((s, b) => s + b.cgstAmount, 0);
  const outSgst = sales.reduce((s, b) => s + b.sgstAmount, 0);
  const outIgst = sales.reduce((s, b) => s + b.igstAmount, 0);
  const itcTotal = purch.reduce((s, p) => s + p.taxAmount, 0);

  const rows = [
    { id: '3.1', section: '3.1(a) Outward Taxable Supplies', taxable: outTaxable, igst: outIgst, cgst: outCgst, sgst: outSgst },
    { id: '4', section: '4(A) Eligible Input Tax Credit (ITC)', taxable: purch.reduce((s, p) => s + p.taxableAmount, 0), igst: 0, cgst: itcTotal / 2, sgst: itcTotal / 2 },
    { id: '6', section: '6.1 Net Tax Payable After ITC', taxable: 0, igst: outIgst, cgst: Math.max(0, outCgst - itcTotal / 2), sgst: Math.max(0, outSgst - itcTotal / 2) },
  ];

  return (
    <SimplePage
      moduleName="GST & Tax Management"
      title="GSTR-3B Summary"
      subtitle={`Monthly self-assessed summary return for ${selectedMonth}`}
      exportName={`gstr3b-${selectedMonth}.csv`}
      kpis={[
        { label: 'Total Outward Tax', value: formatINR(outCgst + outSgst + outIgst), icon: Receipt },
        { label: 'Eligible ITC', value: formatINR(itcTotal) },
        { label: 'Net Payable', value: formatINR(Math.max(0, outCgst + outSgst + outIgst - itcTotal)) },
      ]}
      columns={[
        { key: 'section', label: 'GSTR-3B Table Section' },
        { key: 'taxable', label: 'Taxable Value', numeric: true, render: (r) => formatINR(r.taxable) },
        { key: 'igst', label: 'IGST', numeric: true, render: (r) => formatINR(r.igst) },
        { key: 'cgst', label: 'CGST', numeric: true, render: (r) => formatINR(r.cgst) },
        { key: 'sgst', label: 'SGST', numeric: true, render: (r) => formatINR(r.sgst) },
      ]}
      rows={rows}
    />
  );
}
