import { Hash } from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import SimplePage from '../common/SimplePage';

export default function HsnSacCodes() {
  const { products } = useErp();
  const rows = products.map((p) => ({
    id: p.id,
    hsnCode: p.hsnCode,
    productName: p.name,
    category: p.category,
    gstPct: `${p.gstPct}%`,
    cgst: `${p.gstPct / 2}%`,
    sgst: `${p.gstPct / 2}%`,
  }));

  return (
    <SimplePage
      moduleName="Inventory Management"
      title="HSN / SAC Codes"
      subtitle="Harmonized System Nomenclature & GST slab mapping for all products"
      exportName="hsn-sac-codes.csv"
      kpis={[{ label: 'Mapped SKUs', value: rows.length, icon: Hash }]}
      columns={[
        { key: 'hsnCode', label: 'HSN / SAC Code' },
        { key: 'productName', label: 'Description' },
        { key: 'category', label: 'Category' },
        { key: 'gstPct', label: 'IGST %' },
        { key: 'cgst', label: 'CGST %' },
        { key: 'sgst', label: 'SGST %' },
      ]}
      rows={rows}
    />
  );
}
