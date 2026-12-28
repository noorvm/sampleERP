import React, { useRef, useState } from 'react';
import {
  Building2,
  Camera,
  ChevronDown,
  Save,
  X,
  Check,
  Landmark,
} from 'lucide-react';
import { useErp } from '../../context/ErpContext';

const CATEGORY_CATALOG = [
  {
    name: 'Electronics & Appliances',
    products: [
      'Mobile Phones',
      'LED TV',
      'Refrigerators',
      'Washing Machines',
      'Laptops',
      'Mixer Grinder',
      'Ceiling Fans',
      'Chargers & Cables',
      'POS & Barcode Scanners',
      'Speakers & Audio',
    ],
  },
  {
    name: 'Grocery & Supermarket',
    products: [
      'Rice & Grains',
      'Wheat Flour',
      'Cooking Oil',
      'Pulses & Dal',
      'Spices & Masala',
      'Tea & Coffee',
      'Sugar & Salt',
      'Packaged Snacks',
      'Soaps & Detergents',
      'Dairy Products',
    ],
  },
  {
    name: 'Textile & Apparel',
    products: [
      'Mens Casual Wear',
      'Womens Ethnic Wear',
      'Kids Clothing',
      'Formal Shirts & Trousers',
      'Sarees & Dress Materials',
      'Innerwear & Loungewear',
      'Winter Jackets & Sweaters',
      'Home Linen & Bedsheets',
    ],
  },
  {
    name: 'Vegetables & Fruits',
    products: [
      'Fresh Leafy Greens',
      'Root Vegetables',
      'Seasonal Tropical Fruits',
      'Citrus & Berries',
      'Exotic Vegetables',
      'Organic Farm Produce',
    ],
  },
  {
    name: 'Bakery & Confectionery',
    products: [
      'Fresh Breads & Buns',
      'Cakes & Pastries',
      'Cookies & Biscuits',
      'Chocolates & Candies',
      'Savory Puffs & Snacks',
      'Artisanal Desserts',
    ],
  },
  {
    name: 'Pharmacy & Medical',
    products: [
      'Prescription Medicines',
      'OTC Pain & Fever Relief',
      'First Aid & Bandages',
      'Vitamins & Supplements',
      'Surgical & Diagnostic Kits',
      'Baby Care & Hygiene',
    ],
  },
  {
    name: 'Hardware & Electricals',
    products: [
      'LED Bulbs & Tube Lights',
      'Switches & Sockets',
      'Wires & Cables',
      'Power Tools & Drills',
      'Plumbing Pipes & Fittings',
      'Paints & Adhesives',
    ],
  },
  {
    name: 'Footwear & Accessories',
    products: [
      'Casual Sneakers',
      'Formal Leather Shoes',
      'Sandals & Flip-Flops',
      'Sports & Running Shoes',
      'Belts & Wallets',
      'Backpacks & Travel Bags',
    ],
  },
];

export default function CompanyProfile() {
  const {
    companySettings,
    updateCompanySettings,
    branches,
    updateBranch,
  } = useErp();
  const store = branches?.[0] || {};
  const logoInputRef = useRef(null);
  const productsScrollRef = useRef(null);
  const [logoPreview, setLogoPreview] = useState(companySettings?.companyLogo || '');
  const [toast, setToast] = useState('');

  const initialCategories =
    Array.isArray(companySettings?.selectedCategories) &&
    companySettings.selectedCategories.length > 0
      ? companySettings.selectedCategories
      : ['Electronics & Appliances'];

  const [selectedCategories, setSelectedCategories] = useState(initialCategories);
  const [showProductModal, setShowProductModal] = useState(false);
  const [draftCategories, setDraftCategories] = useState(initialCategories);

  const [form, setForm] = useState({
    companyName: companySettings?.companyName || 'SKYOBYTE RETAIL PVT LTD',
    storeName: store?.name || 'Main Store',
    phone: companySettings?.phone || store?.contactNumber || store?.phone || '+91 484 235 8810',
    city: store?.city || 'Kochi',
    state: store?.state || 'Kerala',
    pincode: store?.pincode || '682016',
    registeredAddress:
      companySettings?.registeredAddress ||
      store?.address ||
      'SkyeByte Corporate Tower, MG Road, Kochi, Kerala 682016',
    adminEmail: companySettings?.adminEmail || store?.email || 'admin@skyebyte.in',
    gstNumber: companySettings?.gstNumber || store?.gstin || '32AABCS4821K1Z9',
    storeUpiId: companySettings?.storeUpiId || store?.upiDetails?.upiId || 'skyebyte@okicici',
    bankName: store?.bankDetails?.bankName || store?.bankName || 'HDFC Bank',
    accountHolderName:
      store?.bankDetails?.accountHolderName ||
      companySettings?.companyName ||
      'SKYOBYTE RETAIL PVT LTD',
    accountNumber: store?.bankDetails?.accountNumber || store?.accountNumber || '50200048192834',
    ifscCode: store?.bankDetails?.ifscCode || store?.ifscCode || 'HDFC0000020',
    bankBranch: store?.bankDetails?.bankBranch || 'MG Road Branch, Kochi',
    invoiceFooter:
      companySettings?.invoiceFooter ||
      'Goods once sold will not be taken back without original invoice. Subject to local jurisdiction.',
  });

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setLogoPreview(String(reader.result || ''));
    reader.readAsDataURL(file);
  };

  const openCategoryModal = () => {
    setDraftCategories([...selectedCategories]);
    setShowProductModal(true);
  };

  const toggleDraftCategory = (catName) => {
    setDraftCategories((prev) =>
      prev.includes(catName)
        ? prev.filter((c) => c !== catName)
        : [...prev, catName]
    );
  };

  const acceptCategorySelection = () => {
    if (draftCategories.length === 0) return;
    setSelectedCategories([...draftCategories]);
    setShowProductModal(false);
  };

  const handleSaveSettings = (e) => {
    e.preventDefault();
    if (!form.companyName.trim()) return;

    updateCompanySettings({
      companyName: form.companyName.trim(),
      companyLogo: logoPreview,
      registeredAddress: form.registeredAddress.trim(),
      adminEmail: form.adminEmail.trim(),
      phone: form.phone.trim(),
      gstNumber: form.gstNumber.trim().toUpperCase(),
      storeUpiId: form.storeUpiId.trim(),
      invoiceFooter: form.invoiceFooter.trim(),
      selectedCategories,
    });

    updateBranch(store.id || 'br-main', {
      name: form.storeName.trim() || 'Main Store',
      contactNumber: form.phone.trim(),
      phone: form.phone.trim(),
      email: form.adminEmail.trim(),
      address: form.registeredAddress.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      pincode: form.pincode.trim(),
      taxNumber: form.gstNumber.trim().toUpperCase(),
      gstin: form.gstNumber.trim().toUpperCase(),
      bankDetails: {
        bankName: form.bankName.trim(),
        accountHolderName: form.accountHolderName.trim() || form.companyName.trim(),
        accountNumber: form.accountNumber.trim(),
        ifscCode: form.ifscCode.trim().toUpperCase(),
        bankBranch: form.bankBranch.trim(),
      },
      upiDetails: {
        upiId: form.storeUpiId.trim(),
        upiNumber: form.phone.trim(),
        upiQr: store?.upiDetails?.upiQr || '',
      },
    });

    setToast('Store & Company Settings saved successfully.');
    setTimeout(() => setToast(''), 3500);
  };

  const activeCatalogSections = CATEGORY_CATALOG.filter((cat) =>
    draftCategories.includes(cat.name)
  );

  return (
    <div className="cp-page">
      {/* Page Top Heading */}
      <div className="cp-page-head">
        <div className="cp-eyebrow">SINGLE STORE ADMINISTRATION</div>
        <h1 className="cp-page-title">Store &amp; Company Settings</h1>
      </div>

      {toast && <div className="cp-toast">{toast}</div>}

      {/* Main Settings Card */}
      <form className="cp-card" onSubmit={handleSaveSettings}>
        <div className="cp-card-header">
          <Building2 size={17} className="cp-card-icon" />
          <h2 className="cp-card-title">Store &amp; Company Profile</h2>
        </div>

        <div className="cp-card-body">
          {/* Company Logo Upload Box */}
          <div className="cp-logo-box">
            <div className="cp-logo-badge">
              {logoPreview ? (
                <img src={logoPreview} alt="Company Logo" className="cp-logo-img" />
              ) : (
                <span>SB</span>
              )}
            </div>

            <div className="cp-logo-meta">
              <span className="cp-logo-label">Company Logo</span>
              <input
                ref={logoInputRef}
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={handleLogoUpload}
              />
              <button
                type="button"
                className="cp-upload-btn"
                onClick={() => logoInputRef.current?.click()}
              >
                <Camera size={14} />
                <span>Upload Logo</span>
              </button>
            </div>
          </div>

          {/* Company Name & Store Name */}
          <div className="cp-grid-2">
            <div className="cp-field">
              <label className="cp-label">Company Name *</label>
              <input
                type="text"
                className="cp-input"
                value={form.companyName}
                onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                required
              />
            </div>

            <div className="cp-field">
              <label className="cp-label">Store Display Name *</label>
              <input
                type="text"
                className="cp-input"
                value={form.storeName}
                onChange={(e) => setForm({ ...form, storeName: e.target.value })}
                required
              />
            </div>
          </div>

          {/* Product Type Selector Box */}
          <div className="cp-field">
            <label className="cp-label">Product Type</label>
            <div className="cp-ptype-bar">
              <div className="cp-ptype-chips">
                {selectedCategories.map((cat) => (
                  <span key={cat} className="cp-ptype-chip">
                    {cat}
                  </span>
                ))}
              </div>

              <div className="cp-ptype-right">
                <span className="cp-selected-pill">
                  {selectedCategories.length} Selected
                </span>
                <button
                  type="button"
                  className="cp-change-btn"
                  onClick={openCategoryModal}
                >
                  <span>Change</span>
                  <ChevronDown size={14} />
                </button>
              </div>
            </div>
          </div>

          {/* Registered Address */}
          <div className="cp-field">
            <label className="cp-label">Store / Registered Address</label>
            <textarea
              rows={2}
              className="cp-textarea"
              value={form.registeredAddress}
              onChange={(e) =>
                setForm({ ...form, registeredAddress: e.target.value })
              }
            />
          </div>

          {/* City, State & Pincode */}
          <div className="cp-grid-2">
            <div className="cp-field">
              <label className="cp-label">City</label>
              <input
                type="text"
                className="cp-input"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
              />
            </div>
            <div className="cp-field">
              <label className="cp-label">State &amp; Pincode</label>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input
                  type="text"
                  className="cp-input"
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  placeholder="State"
                />
                <input
                  type="text"
                  className="cp-input"
                  style={{ maxWidth: '130px' }}
                  value={form.pincode}
                  onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                  placeholder="Pincode"
                />
              </div>
            </div>
          </div>

          {/* Contact Phone & Admin Email */}
          <div className="cp-grid-2">
            <div className="cp-field">
              <label className="cp-label">Store Phone</label>
              <input
                type="text"
                className="cp-input"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>

            <div className="cp-field">
              <label className="cp-label">Admin Email</label>
              <input
                type="email"
                className="cp-input"
                value={form.adminEmail}
                onChange={(e) => setForm({ ...form, adminEmail: e.target.value })}
              />
            </div>
          </div>

          {/* GST Number & Store UPI ID */}
          <div className="cp-grid-2">
            <div className="cp-field">
              <label className="cp-label">GST Number (Optional)</label>
              <input
                type="text"
                className="cp-input cp-uppercase"
                maxLength={15}
                value={form.gstNumber}
                onChange={(e) =>
                  setForm({ ...form, gstNumber: e.target.value.toUpperCase() })
                }
              />
            </div>

            <div className="cp-field">
              <label className="cp-label">Store UPI ID (For Bill QR Code)</label>
              <input
                type="text"
                className="cp-input"
                value={form.storeUpiId}
                onChange={(e) => setForm({ ...form, storeUpiId: e.target.value })}
              />
            </div>
          </div>

          {/* Store Bank Account Details */}
          <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '16px', marginTop: '4px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', color: '#0f172a', fontWeight: 600, fontSize: '14px' }}>
              <Landmark size={15} className="cp-card-icon" />
              <span>Store Bank Account Details</span>
            </div>
            <div className="cp-grid-2">
              <div className="cp-field">
                <label className="cp-label">Bank Name</label>
                <input
                  type="text"
                  className="cp-input"
                  value={form.bankName}
                  onChange={(e) => setForm({ ...form, bankName: e.target.value })}
                />
              </div>
              <div className="cp-field">
                <label className="cp-label">Account Holder Name</label>
                <input
                  type="text"
                  className="cp-input"
                  value={form.accountHolderName}
                  onChange={(e) =>
                    setForm({ ...form, accountHolderName: e.target.value })
                  }
                />
              </div>
              <div className="cp-field">
                <label className="cp-label">Account Number</label>
                <input
                  type="text"
                  className="cp-input"
                  value={form.accountNumber}
                  onChange={(e) =>
                    setForm({ ...form, accountNumber: e.target.value })
                  }
                />
              </div>
              <div className="cp-field">
                <label className="cp-label">IFSC Code</label>
                <input
                  type="text"
                  className="cp-input cp-uppercase"
                  value={form.ifscCode}
                  onChange={(e) =>
                    setForm({ ...form, ifscCode: e.target.value.toUpperCase() })
                  }
                />
              </div>
            </div>
            <div className="cp-field">
              <label className="cp-label">Bank Branch</label>
              <input
                type="text"
                className="cp-input"
                value={form.bankBranch}
                onChange={(e) => setForm({ ...form, bankBranch: e.target.value })}
              />
            </div>
          </div>

          {/* Invoice Footer / Declaration Text */}
          <div className="cp-field">
            <label className="cp-label">Invoice Footer / Declaration Text</label>
            <textarea
              rows={2}
              className="cp-textarea"
              value={form.invoiceFooter}
              onChange={(e) =>
                setForm({ ...form, invoiceFooter: e.target.value })
              }
            />
          </div>

          {/* Save Settings Footer */}
          <div className="cp-footer">
            <button type="submit" className="cp-save-btn">
              <Save size={15} />
              <span>Save Settings</span>
            </button>
          </div>
        </div>
      </form>

      {/* ================= SELECT COMPANY PRODUCT TYPES MODAL ================= */}
      {showProductModal && (
        <div
          className="cp-backdrop"
          onClick={() => setShowProductModal(false)}
        >
          <div
            className="pt-modal"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="pt-header">
              <div>
                <h2 className="pt-title">Select Company Product Types</h2>
                <p className="pt-subtitle">
                  Select one or more business categories
                </p>
              </div>
              <button
                type="button"
                className="pt-close-btn"
                onClick={() => setShowProductModal(false)}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            {/* Split Body: Left Categories + Right Available Products */}
            <div className="pt-body">
              {/* Left Category Checklist */}
              <div className="pt-left">
                {CATEGORY_CATALOG.map((cat) => {
                  const checked = draftCategories.includes(cat.name);
                  return (
                    <button
                      key={cat.name}
                      type="button"
                      className={`pt-cat-item ${checked ? 'is-checked' : ''}`}
                      onClick={() => toggleDraftCategory(cat.name)}
                    >
                      <span className={`pt-checkbox ${checked ? 'is-checked' : ''}`}>
                        {checked && <Check size={12} strokeWidth={3} />}
                      </span>
                      <span className="pt-cat-name">{cat.name}</span>
                    </button>
                  );
                })}
              </div>

              {/* Right Available Products Preview */}
              <div className="pt-right">
                <div className="pt-right-top">
                  <span className="pt-right-eyebrow">
                    AVAILABLE PRODUCTS IN SELECTED CATEGORIES
                  </span>
                  <span className="pt-cat-count-pill">
                    {draftCategories.length} Category Selected
                  </span>
                </div>

                {activeCatalogSections.length === 0 ? (
                  <div className="pt-empty">
                    Select at least one category on the left to view available products.
                  </div>
                ) : (
                  <div ref={productsScrollRef} className="pt-sections">
                    {activeCatalogSections.map((sec) => (
                      <div key={sec.name} className="pt-section">
                        <h4 className="pt-sec-title">{sec.name}</h4>
                        <div className="pt-prod-grid">
                          {sec.products.map((prod) => (
                            <div key={prod} className="pt-prod-pill">
                              {prod}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="pt-footer">
              <span className="pt-footer-count">
                {draftCategories.length} product type(s) selected
              </span>

              <div className="pt-footer-actions">
                <button
                  type="button"
                  className="pt-cancel-btn"
                  onClick={() => setShowProductModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="pt-accept-btn"
                  disabled={draftCategories.length === 0}
                  onClick={acceptCategorySelection}
                >
                  Accept Selection
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}