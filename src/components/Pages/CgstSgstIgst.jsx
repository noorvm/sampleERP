import { Percent } from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';

export default function CgstSgstIgst() {
  const { products } = useErp();
  const slabs = [0, 5, 12, 18, 28].map((rate) => ({
    id: `SLAB-${rate}`,
    slab: `${rate}% GST`,
    cgst: `${rate / 2}%`,
    sgst: `${rate / 2}%`,
    igst: `${rate}%`,
    skuCount: products.filter((p) => p.gstPct === rate).length,
    applicability: rate === 0 ? 'Exempt / Essentials' : rate === 12 ? 'Paper & Dairy' : 'Electronics & IT',
  }));

  return (
    <SimplePage
      moduleName="GST & Tax Management"
      title="CGST / SGST / IGST"
      subtitle="Configured GST tax slabs and intra-state vs inter-state split"
      exportName="gst-tax-rates.csv"
      kpis={[{ label: 'GST Slabs', value: slabs.length, icon: Percent }]}
      columns={[
        { key: 'slab', label: 'Tax Slab' },
        { key: 'cgst', label: 'CGST' },
        { key: 'sgst', label: 'SGST' },
        { key: 'igst', label: 'IGST' },
        { key: 'skuCount', label: 'Mapped SKUs', numeric: true },
        { key: 'applicability', label: 'Category Scope' },
      ]}
      rows={slabs}
    />
  );
}
