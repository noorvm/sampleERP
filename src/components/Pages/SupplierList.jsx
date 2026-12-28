import React, { useMemo, useState } from 'react';
import {
  Eye,
  ArrowLeft,
  Pencil,
  Search,
  X,
} from 'lucide-react';

const INITIAL_VENDORS = [
  {
    id: 'VND-01',
    name: 'Malabar Tech Distributors',
    contactPerson: 'Rajesh Nair',
    city: 'Kozhikode',
    state: 'Kerala',
    address: '2nd Floor, Hilite Business Park, Thondayad Bypass',
    phone: '+91 98471 22340',
    email: 'accounts@malabartech.in',
    gstin: '32AAACM4512D1ZP',
    openingBalance: 45000,
    notes: 'Primary IT peripherals, thermal printers, and POS terminal distributor.',
    purchases: [
      {
        date: '2026-12-04',
        refId: 'REQ-2026-290',
        productName: 'Epson TM-T82III Thermal Printer',
        brandModel: 'Epson • TM-T82III-USB',
        hsn: '84433290',
        qty: 10,
        unit: 'Pcs',
        landingCost: 9200,
        gstPct: 18,
        taxAmount: 16560,
        totalAmount: 108560,
        status: 'Approved',
      },
      {
        date: '2026-11-22',
        refId: 'REQ-2026-274',
        productName: 'Posiflex XT-3815 Touch POS Terminal',
        brandModel: 'Posiflex • XT-3815-I3',
        hsn: '84714190',
        qty: 4,
        unit: 'Set',
        landingCost: 26500,
        gstPct: 18,
        taxAmount: 19080,
        totalAmount: 125080,
        status: 'Approved',
      },
      {
        date: '2026-12-02',
        refId: 'REQ-2026-303',
        productName: 'Zebra DS2208 Corded 2D Imager',
        brandModel: 'Zebra • DS2208-SR',
        hsn: '84716090',
        qty: 10,
        unit: 'Pcs',
        landingCost: 4900,
        gstPct: 18,
        taxAmount: 8820,
        totalAmount: 57820,
        status: 'Approved',
      },
    ],
  },
  {
    id: 'VND-02',
    name: 'Calicut Electro Hub Pvt Ltd',
    contactPerson: 'Shameer K',
    city: 'Kozhikode',
    state: 'Kerala',
    address: 'SM Street, Near Railway Station Road, Kozhikode',
    phone: '+91 94470 88912',
    email: 'billing@calicutelectro.in',
    gstin: '32AABCC8821K1Z4',
    openingBalance: 18500,
    notes: 'Networking switches, cash drawers, and barcode accessories.',
    purchases: [
      {
        date: '2026-12-01',
        refId: 'REQ-2026-281',
        productName: 'Heavy Duty RJ11 Cash Drawer',
        brandModel: 'SkyeByte • CD-410',
        hsn: '84732900',
        qty: 6,
        unit: 'Pcs',
        landingCost: 3100,
        gstPct: 18,
        taxAmount: 3348,
        totalAmount: 21948,
        status: 'Approved',
      },
    ],
  },
  {
    id: 'VND-03',
    name: 'Southern Paper & Consumables',
    contactPerson: 'Meera Menon',
    city: 'Palakkad',
    state: 'Kerala',
    address: 'Industrial Estate Phase II, Kanjikode, Palakkad',
    phone: '+91 97452 33109',
    email: 'orders@southernpaper.co.in',
    gstin: '32AADCS9910E1Z8',
    openingBalance: 0,
    notes: '80mm thermal paper rolls and adhesive barcode label rolls.',
    purchases: [
      {
        date: '2026-11-28',
        refId: 'REQ-2026-265',
        productName: '80mm x 60m Thermal Receipt Rolls (Box of 50)',
        brandModel: 'EcoRoll • TR-8060',
        hsn: '48119099',
        qty: 12,
        unit: 'Box',
        landingCost: 2200,
        gstPct: 12,
        taxAmount: 3168,
        totalAmount: 29568,
        status: 'Approved',
      },
    ],
  },
];

const fmtINR = (val) =>
  `₹${Number(val || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export default function SupplierList() {
  const [vendors, setVendors] = useState(INITIAL_VENDORS);
  const [selectedVendorId, setSelectedVendorId] = useState(null);
  const [editingVendor, setEditingVendor] = useState(null);

  // Filters inside Vendor Detail view
  const [productSearch, setProductSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');

  const selectedVendor = useMemo(
    () => vendors.find((v) => v.id === selectedVendorId) || null,
    [vendors, selectedVendorId]
  );

  const filteredPurchases = useMemo(() => {
    if (!selectedVendor) return [];
    const q = productSearch.trim().toLowerCase();
    return selectedVendor.purchases.filter((item) => {
      const matchesText =
        !q ||
        item.productName.toLowerCase().includes(q) ||
        item.refId.toLowerCase().includes(q) ||
        item.brandModel.toLowerCase().includes(q) ||
        item.hsn.includes(q);
      const matchesDate = !dateFilter || item.date === dateFilter;
      return matchesText && matchesDate;
    });
  }, [selectedVendor, productSearch, dateFilter]);

  const purchaseStats = useMemo(() => {
    if (!selectedVendor) {
      return { entries: 0, units: 0, value: 0 };
    }
    return selectedVendor.purchases.reduce(
      (acc, p) => ({
        entries: acc.entries + 1,
        units: acc.units + Number(p.qty || 0),
        value: acc.value + Number(p.totalAmount || 0),
      }),
      { entries: 0, units: 0, value: 0 }
    );
  }, [selectedVendor]);

  const handleOpenVendor = (vendorId) => {
    setSelectedVendorId(vendorId);
    setProductSearch('');
    setDateFilter('');
  };

  const handleSaveVendorEdit = (e) => {
    e.preventDefault();
    if (!editingVendor) return;
    setVendors((prev) =>
      prev.map((v) =>
        v.id === editingVendor.id
          ? {
              ...editingVendor,
              openingBalance: Number(editingVendor.openingBalance || 0),
            }
          : v
      )
    );
    setEditingVendor(null);
  };

  // ================= DETAIL VIEW (ON CLICKING VIEW) =================
  if (selectedVendor) {
    return (
      <div className="sl-page">
        {/* Top Action Bar */}
        <div className="sl-detail-topbar">
          <div className="sl-detail-title-group">
            <button
              type="button"
              className="sl-back-btn"
              onClick={() => setSelectedVendorId(null)}
            >
              <ArrowLeft size={14} />
              <span>Back to Vendors</span>
            </button>

            <h1 className="sl-vendor-heading">{selectedVendor.name}</h1>
            <span className="sl-gstin-pill">{selectedVendor.gstin}</span>
          </div>

          <button
            type="button"
            className="sl-edit-btn"
            onClick={() => setEditingVendor({ ...selectedVendor })}
          >
            <Pencil size={14} />
            <span>Edit Vendor</span>
          </button>
        </div>

        {/* Vendor Info Summary Card */}
        <div className="sl-info-card">
          <div className="sl-info-grid">
            <div className="sl-info-cell">
              <span className="sl-info-label">SUPPLIER NAME</span>
              <span className="sl-info-val">{selectedVendor.name}</span>
            </div>

            <div className="sl-info-cell">
              <span className="sl-info-label">CONTACT PERSON</span>
              <span className="sl-info-val">{selectedVendor.contactPerson}</span>
            </div>

            <div className="sl-info-cell">
              <span className="sl-info-label">PHONE / MOBILE</span>
              <span className="sl-info-val">{selectedVendor.phone}</span>
            </div>

            <div className="sl-info-cell">
              <span className="sl-info-label">EMAIL</span>
              <span className="sl-info-val">{selectedVendor.email}</span>
            </div>

            <div className="sl-info-cell">
              <span className="sl-info-label">OPENING BALANCE</span>
              <span className="sl-info-val">
                {fmtINR(selectedVendor.openingBalance)}
              </span>
            </div>

            <div className="sl-info-cell">
              <span className="sl-info-label">CITY</span>
              <span className="sl-info-val">{selectedVendor.city}</span>
            </div>

            <div className="sl-info-cell sl-span-2">
              <span className="sl-info-label">ADDRESS</span>
              <span className="sl-info-val">{selectedVendor.address}</span>
            </div>

            <div className="sl-info-cell">
              <span className="sl-info-label">STATE</span>
              <span className="sl-info-val">{selectedVendor.state}</span>
            </div>

            <div className="sl-info-cell">
              <span className="sl-info-label">NOTES</span>
              <span className="sl-info-val sl-notes-truncate" title={selectedVendor.notes}>
                {selectedVendor.notes}
              </span>
            </div>
          </div>
        </div>

        {/* Products Purchased from Vendor Card */}
        <div className="sl-card">
          <div className="sl-purchases-header">
            <div className="sl-purchases-left">
              <h2 className="sl-purchases-title">Products Purchased from Vendor</h2>
              <div className="sl-stat-pills">
                <span className="sl-pill-gray">
                  Total Purchase Entries: <strong>{purchaseStats.entries}</strong>
                </span>
                <span className="sl-pill-blue">
                  Total Units Supplied: <strong>{purchaseStats.units}</strong>
                </span>
                <span className="sl-pill-green">
                  Total Purchase Value: <strong>{fmtINR(purchaseStats.value)}</strong>
                </span>
              </div>
            </div>

            <div className="sl-purchases-filters">
              <div className="sl-search-wrap">
                <Search size={14} className="sl-search-ico" />
                <input
                  type="text"
                  className="sl-search-input"
                  placeholder="Search product or ref..."
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                />
              </div>

              <input
                type="date"
                className="sl-date-input"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
              />
            </div>
          </div>

          <div className="sl-purchases-table-wrap">
            <table className="sl-table sl-purchases-table">
              <thead>
                <tr>
                  <th style={{ width: '15%' }}>Date &amp; Ref ID</th>
                  <th style={{ width: '32%' }}>Product, Brand &amp; HSN</th>
                  <th style={{ width: '10%' }}>Qty</th>
                  <th className="sl-num" style={{ width: '18%' }}>Cost &amp; GST</th>
                  <th className="sl-num" style={{ width: '14%' }}>Total (₹)</th>
                  <th className="sl-center" style={{ width: '11%' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredPurchases.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="sl-empty">
                      No purchase records match your filter.
                    </td>
                  </tr>
                ) : (
                  filteredPurchases.map((row) => (
                    <tr key={row.refId}>
                      <td>
                        <div className="sl-cell-main">{row.date}</div>
                        <div className="sl-mono sl-cell-sub">{row.refId}</div>
                      </td>
                      <td>
                        <div className="sl-prod-name">{row.productName}</div>
                        <div className="sl-brand-model">
                          {row.brandModel} • HSN {row.hsn}
                        </div>
                      </td>
                      <td>
                        <span className="sl-cell-main">
                          {row.qty} {row.unit}
                        </span>
                      </td>
                      <td className="sl-num">
                        <div className="sl-cell-main tabular-nums">{fmtINR(row.landingCost)}</div>
                        <div className="sl-cell-sub tabular-nums">
                          {row.gstPct}% ({fmtINR(row.taxAmount)})
                        </div>
                      </td>
                      <td className="sl-num sl-total-bold tabular-nums">
                        {fmtINR(row.totalAmount)}
                      </td>
                      <td className="sl-center">
                        <span className="sl-status-approved">{row.status}</span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Edit Vendor Modal */}
        {editingVendor && (
          <div className="sl-backdrop" onClick={() => setEditingVendor(null)}>
            <form
              className="sl-modal"
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleSaveVendorEdit}
            >
              <div className="sl-modal-head">
                <h3>Edit Vendor Details</h3>
                <button
                  type="button"
                  className="sl-close-btn"
                  onClick={() => setEditingVendor(null)}
                >
                  <X size={16} />
                </button>
              </div>

              <div className="sl-modal-body">
                <label className="sl-m-label">
                  Supplier Name *
                  <input
                    type="text"
                    className="sl-m-input"
                    value={editingVendor.name}
                    onChange={(e) =>
                      setEditingVendor({ ...editingVendor, name: e.target.value })
                    }
                    required
                  />
                </label>

                <div className="sl-m-grid-2">
                  <label className="sl-m-label">
                    Contact Person
                    <input
                      type="text"
                      className="sl-m-input"
                      value={editingVendor.contactPerson}
                      onChange={(e) =>
                        setEditingVendor({
                          ...editingVendor,
                          contactPerson: e.target.value,
                        })
                      }
                    />
                  </label>

                  <label className="sl-m-label">
                    Phone / Mobile
                    <input
                      type="text"
                      className="sl-m-input"
                      value={editingVendor.phone}
                      onChange={(e) =>
                        setEditingVendor({ ...editingVendor, phone: e.target.value })
                      }
                    />
                  </label>
                </div>

                <div className="sl-m-grid-2">
                  <label className="sl-m-label">
                    Email
                    <input
                      type="email"
                      className="sl-m-input"
                      value={editingVendor.email}
                      onChange={(e) =>
                        setEditingVendor({ ...editingVendor, email: e.target.value })
                      }
                    />
                  </label>

                  <label className="sl-m-label">
                    GSTIN
                    <input
                      type="text"
                      className="sl-m-input"
                      value={editingVendor.gstin}
                      onChange={(e) =>
                        setEditingVendor({
                          ...editingVendor,
                          gstin: e.target.value.toUpperCase(),
                        })
                      }
                    />
                  </label>
                </div>

                <div className="sl-m-grid-2">
                  <label className="sl-m-label">
                    City
                    <input
                      type="text"
                      className="sl-m-input"
                      value={editingVendor.city}
                      onChange={(e) =>
                        setEditingVendor({ ...editingVendor, city: e.target.value })
                      }
                    />
                  </label>

                  <label className="sl-m-label">
                    Opening Balance (₹)
                    <input
                      type="number"
                      className="sl-m-input"
                      value={editingVendor.openingBalance}
                      onChange={(e) =>
                        setEditingVendor({
                          ...editingVendor,
                          openingBalance: e.target.value,
                        })
                      }
                    />
                  </label>
                </div>

                <label className="sl-m-label">
                  Address
                  <input
                    type="text"
                    className="sl-m-input"
                    value={editingVendor.address}
                    onChange={(e) =>
                      setEditingVendor({ ...editingVendor, address: e.target.value })
                    }
                  />
                </label>

                <label className="sl-m-label">
                  Notes
                  <input
                    type="text"
                    className="sl-m-input"
                    value={editingVendor.notes}
                    onChange={(e) =>
                      setEditingVendor({ ...editingVendor, notes: e.target.value })
                    }
                  />
                </label>

                <div className="sl-modal-foot">
                  <button
                    type="button"
                    className="sl-back-btn"
                    onClick={() => setEditingVendor(null)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="sl-edit-btn">
                    Save Changes
                  </button>
                </div>
              </div>
            </form>
          </div>
        )}
      </div>
    );
  }

  // ================= MAIN DIRECTORY LIST VIEW =================
  return (
    <div className="sl-page">
      <div className="sl-card">
        <div className="sl-dir-header">
          <h2 className="sl-dir-title">Vendor Directory ({vendors.length})</h2>
          <span className="sl-branch-pill">Main Store</span>
        </div>

        <div className="sl-table-wrap">
          <table className="sl-table">
            <thead>
              <tr>
                <th>Vendor</th>
                <th>Phone</th>
                <th>GSTIN</th>
                <th className="sl-num">Opening Bal</th>
                <th className="sl-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {vendors.map((v) => (
                <tr key={v.id}>
                  <td>
                    <div className="sl-vendor-name">{v.name}</div>
                    <div className="sl-vendor-sub">
                      {v.contactPerson} • {v.city}
                    </div>
                  </td>
                  <td className="sl-nowrap">{v.phone}</td>
                  <td className="sl-mono sl-nowrap">{v.gstin}</td>
                  <td className="sl-num sl-bal-bold sl-nowrap">
                    {fmtINR(v.openingBalance)}
                  </td>
                  <td className="sl-center">
                    <button
                      type="button"
                      className="sl-view-btn"
                      onClick={() => handleOpenVendor(v.id)}
                    >
                      <Eye size={14} />
                      <span>View</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}