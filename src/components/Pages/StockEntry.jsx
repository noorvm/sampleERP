import React, { useMemo, useState } from 'react';
import { Package, Send } from 'lucide-react';
import { useErp } from '../../context/ErpContext';

const fmt4 = (v) => {
  const n = parseFloat(v);
  return Number.isFinite(n) ? n.toFixed(4) : '0.0000';
};

export default function StockEntry() {
  const { products, suppliers, filterByBranch, getBranchName } = useErp();

  const scopedProducts = useMemo(() => filterByBranch(products), [products, filterByBranch]);

  const productsByHsn = useMemo(
    () =>
      [...scopedProducts]
        .filter((p) => p.hsnCode)
        .sort((a, b) => String(a.hsnCode).localeCompare(String(b.hsnCode))),
    [scopedProducts]
  );

  const productsBySerial = useMemo(
    () =>
      [...scopedProducts]
        .filter((p) => p.serialNo)
        .sort((a, b) => String(a.serialNo).localeCompare(String(b.serialNo))),
    [scopedProducts]
  );

  const vendorOptions = useMemo(() => {
    const list = suppliers.map(
      (s) => `${s.name}${s.gstin ? ` (GSTIN: ${s.gstin})` : ''}`
    );
    if (list.length > 0) return list;
    return [
      'Malabar Tech Distributors (Kozhikode • GSTIN: 32AAACM4512D1ZP)',
      'Kochi Retail Systems Pvt Ltd (Ernakulam • GSTIN: 32AABCK8921F1Z4)',
      'Trivandrum POS & Peripherals (TVM • GSTIN: 32AAACT3309M1Z8)',
    ];
  }, [suppliers]);

  const [selectedSku, setSelectedSku] = useState('');
  const [toast, setToast] = useState('');

  const createEmptyForm = (vendor = '') => ({
    vendor,
    igstPct: '18',
    landingCost: '',
    marginPct: '15',
    marginAmount: '',
    gstExclusiveRate: '',
    gstInclusiveRate: '',
    mrp: '',
  });

  const [form, setForm] = useState(() => createEmptyForm(vendorOptions[0] || ''));

  const selectedProduct = useMemo(
    () => scopedProducts.find((x) => x.id === selectedSku) || null,
    [scopedProducts, selectedSku]
  );

  const igst = parseFloat(form.igstPct) || 0;
  const cgst = igst / 2;
  const sgst = igst / 2;

  const recalcFromCost = (costVal, marginPctVal, gstVal) => {
    const cost = parseFloat(costVal);
    const mPct = parseFloat(marginPctVal) || 0;
    if (!Number.isFinite(cost) || cost <= 0) {
      return { marginAmount: '', gstExclusiveRate: '', gstInclusiveRate: '', mrp: '' };
    }
    const mAmt = (cost * mPct) / 100;
    const excl = cost + mAmt;
    const incl = excl * (1 + gstVal / 100);
    return {
      marginAmount: fmt4(mAmt),
      gstExclusiveRate: fmt4(excl),
      gstInclusiveRate: fmt4(incl),
      mrp: fmt4(incl),
    };
  };

  const onLandingCostChange = (val) => {
    setForm((p) => ({
      ...p,
      landingCost: val,
      ...recalcFromCost(val, p.marginPct, igst),
    }));
  };

  const onMarginPctChange = (val) => {
    setForm((p) => ({
      ...p,
      marginPct: val,
      ...recalcFromCost(p.landingCost, val, igst),
    }));
  };

  const onMarginAmountChange = (val) => {
    const cost = parseFloat(form.landingCost) || 0;
    const mAmt = parseFloat(val);
    if (!Number.isFinite(mAmt)) {
      setForm((p) => ({ ...p, marginAmount: val }));
      return;
    }
    const mPct = cost > 0 ? ((mAmt / cost) * 100).toFixed(2) : '0';
    const excl = cost + mAmt;
    const incl = excl * (1 + igst / 100);
    setForm((p) => ({
      ...p,
      marginAmount: val,
      marginPct: String(Number(mPct)),
      gstExclusiveRate: fmt4(excl),
      gstInclusiveRate: fmt4(incl),
      mrp: fmt4(incl),
    }));
  };

  const onGstExclusiveChange = (val) => {
    const cost = parseFloat(form.landingCost) || 0;
    const excl = parseFloat(val);
    if (!Number.isFinite(excl)) {
      setForm((p) => ({ ...p, gstExclusiveRate: val }));
      return;
    }
    const mAmt = excl - cost;
    const mPct = cost > 0 ? ((mAmt / cost) * 100).toFixed(2) : '0';
    const incl = excl * (1 + igst / 100);
    setForm((p) => ({
      ...p,
      gstExclusiveRate: val,
      marginAmount: fmt4(mAmt),
      marginPct: String(Number(mPct)),
      gstInclusiveRate: fmt4(incl),
      mrp: fmt4(incl),
    }));
  };

  const onGstInclusiveChange = (val) => {
    const cost = parseFloat(form.landingCost) || 0;
    const incl = parseFloat(val);
    if (!Number.isFinite(incl)) {
      setForm((p) => ({ ...p, gstInclusiveRate: val }));
      return;
    }
    const excl = incl / (1 + igst / 100);
    const mAmt = excl - cost;
    const mPct = cost > 0 ? ((mAmt / cost) * 100).toFixed(2) : '0';
    setForm((p) => ({
      ...p,
      gstInclusiveRate: val,
      gstExclusiveRate: fmt4(excl),
      marginAmount: fmt4(mAmt),
      marginPct: String(Number(mPct)),
      mrp: fmt4(incl),
    }));
  };

  const onIgstChange = (val) => {
    const newGst = parseFloat(val) || 0;
    setForm((p) => ({
      ...p,
      igstPct: val,
      ...recalcFromCost(p.landingCost, p.marginPct, newGst),
    }));
  };

  const handleSelectProduct = (skuId) => {
    setSelectedSku(skuId);
    if (!skuId) {
      setForm(createEmptyForm(vendorOptions[0] || ''));
      return;
    }
    const item = scopedProducts.find((x) => x.id === skuId);
    if (!item) return;

    const cost = Number(item.purchasedPrice || 0);
    const sell = Number(item.sellPrice || 0);
    const marginPct =
      cost > 0 && sell > 0
        ? String(Number((((sell - cost) / cost) * 100).toFixed(2)))
        : '15';
    const gstVal = Number(item.gstPct ?? 18);
    const matchingVendor =
      vendorOptions.find((v) =>
        v.toLowerCase().includes(String(item.vendorName || '').toLowerCase())
      ) || vendorOptions[0] || '';
    const calculated = recalcFromCost(cost, marginPct, gstVal);

    setForm({
      vendor: matchingVendor,
      igstPct: String(gstVal),
      landingCost: fmt4(cost),
      marginPct,
      ...calculated,
      mrp: item.mrp ? fmt4(item.mrp) : calculated.mrp,
    });
  };

  // Bottom bar unit summary
  const taxableUnit = parseFloat(form.landingCost) || 0;
  const cgstAmt = (taxableUnit * cgst) / 100;
  const sgstAmt = (taxableUnit * sgst) / 100;
  const finalUnitPrice = taxableUnit + cgstAmt + sgstAmt;

  const isLowStock =
    selectedProduct &&
    selectedProduct.qty <= Number(selectedProduct.lowStockThreshold || 0);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedProduct) {
      setToast('Please select an existing product to restock.');
      setTimeout(() => setToast(''), 3500);
      return;
    }
    setToast(`Stock Entry Request Sent: ${selectedProduct.name} (${selectedProduct.id})`);
    setTimeout(() => setToast(''), 3500);
  };

  return (
    <div className="pe-page">
      {/* Header Row */}
      <div className="pe-top-row">
        <div>
          <h1 className="pe-heading">Stock Entry</h1>
          <p className="pe-subtext">
            Select an existing product from stock by name/SKU, HSN code, or serial number and configure vendor, tax, and pricing.
            <br />
            Requests go directly to Admin&apos;s Approval Inbox. Once approved, inventory &amp; stock reports update automatically.
          </p>
        </div>
      </div>

      {toast && <div className="pe-toast">{toast}</div>}

      {/* Main White Card */}
      <form className="pe-surface" onSubmit={handleSubmit}>
        {/* Existing Product Selector (Name/SKU, HSN Code, Serial No) */}
        <div className="pe-restock-strip">
          <div className="se-strip-head">
            <span className="pe-field-label">Select Existing Product in Stock *</span>
            {selectedProduct && (
              <button
                type="button"
                className="se-clear-btn"
                onClick={() => handleSelectProduct('')}
              >
                Clear Selection
              </button>
            )}
          </div>

          <div className="se-selector-grid">
            <div className="pe-col">
              <label className="se-sub-label">By Product (Name / SKU)</label>
              <select
                className="pe-control"
                value={selectedSku}
                onChange={(e) => handleSelectProduct(e.target.value)}
                required
              >
                <option value="">-- Choose Existing Product SKU --</option>
                {scopedProducts.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.id} • {p.name} ({p.brand}) • Stock: {p.qty} {p.unit}
                  </option>
                ))}
              </select>
            </div>

            <div className="pe-col">
              <label className="se-sub-label">By HSN Code</label>
              <select
                className="pe-control"
                value={selectedSku}
                onChange={(e) => handleSelectProduct(e.target.value)}
              >
                <option value="">-- Select by HSN Code --</option>
                {productsByHsn.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.hsnCode} — {p.name} ({p.id})
                  </option>
                ))}
              </select>
            </div>

            <div className="pe-col">
              <label className="se-sub-label">By Serial No</label>
              <select
                className="pe-control"
                value={selectedSku}
                onChange={(e) => handleSelectProduct(e.target.value)}
              >
                <option value="">-- Select by Serial No --</option>
                {productsBySerial.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.serialNo} — {p.name} ({p.id})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Flexed Read-Only Product Details */}
          {selectedProduct ? (
            <div className="se-details-card">
              <div className="se-details-header">
                <div className="se-details-title-wrap">
                  <div className="se-details-icon">
                    <Package size={16} />
                  </div>
                  <div>
                    <div className="se-details-name">{selectedProduct.name}</div>
                    <div className="se-details-sub">
                      {selectedProduct.brand || '—'} • {selectedProduct.category || '—'}
                    </div>
                  </div>
                </div>

                <div className="se-details-badges">
                  <span className="se-sku-pill">{selectedProduct.id}</span>
                  <span className={`se-stock-pill${isLowStock ? ' is-low' : ''}`}>
                    Stock: {selectedProduct.qty} {selectedProduct.unit}
                  </span>
                </div>
              </div>

              <div className="se-details-grid">
                <div className="se-detail-item">
                  <span className="se-detail-label">Brand</span>
                  <span className="se-detail-val">{selectedProduct.brand || '—'}</span>
                </div>

                <div className="se-detail-item">
                  <span className="se-detail-label">Model No</span>
                  <span className="se-detail-val">{selectedProduct.modelNo || '—'}</span>
                </div>

                <div className="se-detail-item">
                  <span className="se-detail-label">Serial No</span>
                  <span className="se-detail-val">{selectedProduct.serialNo || '—'}</span>
                </div>

                <div className="se-detail-item">
                  <span className="se-detail-label">HSN Code</span>
                  <span className="se-detail-val">{selectedProduct.hsnCode || '—'}</span>
                </div>

                <div className="se-detail-item">
                  <span className="se-detail-label">Batch No</span>
                  <span className="se-detail-val">{selectedProduct.batchNo || '—'}</span>
                </div>

                <div className="se-detail-item">
                  <span className="se-detail-label">Unit</span>
                  <span className="se-detail-val">{selectedProduct.unit || '—'}</span>
                </div>

                <div className="se-detail-item">
                  <span className="se-detail-label">Warehouse</span>
                  <span className="se-detail-val">{selectedProduct.warehouse || '—'}</span>
                </div>

                <div className="se-detail-item">
                  <span className="se-detail-label">Barcode</span>
                  <span className="se-detail-val">{selectedProduct.barcode || '—'}</span>
                </div>

                <div className="se-detail-item">
                  <span className="se-detail-label">Existing GST</span>
                  <span className="se-detail-val">{selectedProduct.gstPct ?? 0}%</span>
                </div>

                <div className="se-detail-item">
                  <span className="se-detail-label">Expiry Date</span>
                  <span className="se-detail-val">{selectedProduct.expiryDate || 'N/A'}</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="se-empty-hint">
              Select a product by Name/SKU, HSN Code, or Serial No above to view its details.
            </div>
          )}
        </div>

        {/* Supplier / Vendor Name */}
        <div className="pe-col">
          <div className="pe-vendor-head">
            <label className="pe-field-label">Supplier / Vendor Name *</label>
            <button
              type="button"
              className="pe-vendor-link"
              onClick={() => setToast('Demo: Opens Add / Manage Vendors modal')}
            >
              + Add / Manage Vendors
            </button>
          </div>
          <select
            className="pe-control"
            value={form.vendor}
            onChange={(e) => setForm({ ...form, vendor: e.target.value })}
          >
            {vendorOptions.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
        </div>

        {/* Tax & Pricing Panel */}
        <div className="pe-tax-panel">
          <div className="pe-tax-top">
            <span className="pe-tax-heading">
              PRODUCT TAX &amp; PRICING CONFIGURATION (4-DECIMAL PRECISION)
            </span>
            <span className="pe-tax-badge">GST Only • Bidirectional Math</span>
          </div>

          <div className="pe-row-3">
            <div className="pe-col">
              <label className="pe-field-label">IGST % (Slab / Custom)</label>
              <select
                className="pe-control"
                value={form.igstPct}
                onChange={(e) => onIgstChange(e.target.value)}
              >
                <option value="0">0%</option>
                <option value="5">5%</option>
                <option value="12">12%</option>
                <option value="18">18%</option>
                <option value="28">28%</option>
              </select>
            </div>

            <div className="pe-col">
              <label className="pe-field-label">CGST % (IGST / 2)</label>
              <input
                type="text"
                className="pe-control is-muted"
                value={cgst}
                readOnly
              />
            </div>

            <div className="pe-col">
              <label className="pe-field-label">SGST % (IGST / 2)</label>
              <input
                type="text"
                className="pe-control is-muted"
                value={sgst}
                readOnly
              />
            </div>
          </div>

          <div className="pe-row-3">
            <div className="pe-col">
              <label className="pe-field-label">Purchased Amount / Landing Cost (₹) *</label>
              <input
                type="number"
                step="0.0001"
                className="pe-control"
                placeholder="0.0000"
                value={form.landingCost}
                onChange={(e) => onLandingCostChange(e.target.value)}
              />
            </div>

            <div className="pe-col">
              <label className="pe-field-label">Margin %</label>
              <input
                type="number"
                step="0.01"
                className="pe-control"
                placeholder="15"
                value={form.marginPct}
                onChange={(e) => onMarginPctChange(e.target.value)}
              />
            </div>

            <div className="pe-col">
              <label className="pe-field-label">Margin Amount (₹)</label>
              <input
                type="number"
                step="0.0001"
                className="pe-control"
                placeholder="0.0000"
                value={form.marginAmount}
                onChange={(e) => onMarginAmountChange(e.target.value)}
              />
            </div>
          </div>

          <div className="pe-row-3">
            <div className="pe-col">
              <label className="pe-field-label">GST Exclusive Rate (₹) *</label>
              <input
                type="number"
                step="0.0001"
                className="pe-control"
                placeholder="0.0000"
                value={form.gstExclusiveRate}
                onChange={(e) => onGstExclusiveChange(e.target.value)}
              />
            </div>

            <div className="pe-col">
              <label className="pe-field-label">GST Inclusive Rate (₹)</label>
              <input
                type="number"
                step="0.0001"
                className="pe-control"
                placeholder="0.0000"
                value={form.gstInclusiveRate}
                onChange={(e) => onGstInclusiveChange(e.target.value)}
              />
            </div>

            <div className="pe-col">
              <label className="pe-field-label">M.R.P (₹) *</label>
              <input
                type="number"
                step="0.0001"
                className="pe-control"
                placeholder="0.0000"
                value={form.mrp}
                onChange={(e) => setForm({ ...form, mrp: e.target.value })}
              />
            </div>
          </div>

          <div className="pe-tax-footer">
            <span>
              Taxable: <strong>₹{fmt4(taxableUnit)}</strong>
            </span>
            <span className="pe-divider">|</span>
            <span>
              CGST ({cgst}%): <strong>₹{fmt4(cgstAmt)}</strong>
            </span>
            <span className="pe-divider">|</span>
            <span>
              SGST ({sgst}%): <strong>₹{fmt4(sgstAmt)}</strong>
            </span>
            <span className="pe-divider">|</span>
            <span className="pe-final-price">
              Final Unit Price (incl. Tax): <strong>₹{fmt4(finalUnitPrice)}</strong>
            </span>
          </div>
        </div>

        {/* Bottom Submit Button */}
        <div className="pe-action-row">
          <button type="submit" className="pe-primary-btn">
            <Send size={15} />
            <span>Send Stock Request to Admin</span>
          </button>
        </div>
      </form>
    </div>
  );
}
