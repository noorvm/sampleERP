// Standalone mock cash-flow calendar data keyed by branchId -> YYYY-MM-DD
// Supports both 'sales' (Sales / Income) and 'costs' (Costs / Expenses).

export const CALENDAR_DATA_BY_BRANCH = {
  'br-main': {
    // ── 2025 (sample prior-year data for year-arrow navigation) ──
    '2025-11-08': {
      sales: [
        { id: 'INV-2025-1901', party: 'Kochi Digital Systems Pvt Ltd', category: 'POS Hardware', paymentMode: 'Bank Transfer', amount: 28450 },
      ],
      costs: [
        { id: 'EXP-2025-410', party: 'KSEB Electricity Board', category: 'Utilities', paymentMode: 'UPI', amount: 6420 },
      ],
    },
    '2025-12-12': {
      sales: [
        { id: 'INV-2025-1988', party: 'Ramesh Varma', category: 'Electronics', paymentMode: 'UPI', amount: 34990 },
      ],
      costs: [
        { id: 'EXP-2025-445', party: 'Malabar Tech Distributors', category: 'Stock Purchase', paymentMode: 'NEFT', amount: 18500 },
      ],
    },
    '2025-12-22': {
      sales: [
        { id: 'INV-2025-2014', party: 'North Malabar Co-op Society', category: 'Appliances', paymentMode: 'Card', amount: 52600 },
      ],
      costs: [
        { id: 'EXP-2025-452', party: 'MG Road Commercial Rentals', category: 'Rent', paymentMode: 'Bank Transfer', amount: 25000 },
      ],
    },

    // ── 2026: Jan – Nov ──
    '2026-01-06': {
      sales: [
        { id: 'INV-2026-0102', party: 'Travancore Office Solutions', category: 'Computers & Laptops', paymentMode: 'Bank Transfer', amount: 64200 },
        { id: 'INV-2026-0103', party: 'Walk-in Customer', category: 'Consumables', paymentMode: 'Cash', amount: 3540 },
      ],
      costs: [
        { id: 'EXP-2026-011', party: 'MG Road Commercial Rentals', category: 'Rent', paymentMode: 'Bank Transfer', amount: 28000 },
      ],
    },
    '2026-01-19': {
      sales: [
        { id: 'INV-2026-0148', party: 'Malabar Gadget Direct', category: 'Electronics', paymentMode: 'UPI', amount: 41850 },
      ],
      costs: [
        { id: 'EXP-2026-024', party: 'Southern Paper & Consumables', category: 'Supplies', paymentMode: 'UPI', amount: 8900 },
      ],
    },
    '2026-02-11': {
      sales: [
        { id: 'INV-2026-0295', party: 'Kochi Digital Systems Pvt Ltd', category: 'POS Hardware', paymentMode: 'Card', amount: 38900 },
      ],
      costs: [
        { id: 'EXP-2026-047', party: 'KSEB Electricity Board', category: 'Utilities', paymentMode: 'UPI', amount: 7150 },
        { id: 'EXP-2026-048', party: 'MG Road Commercial Rentals', category: 'Rent', paymentMode: 'Bank Transfer', amount: 28000 },
      ],
    },
    '2026-02-24': {
      sales: [
        { id: 'INV-2026-0341', party: 'Fathima Traders & Bakery', category: 'Electronics', paymentMode: 'UPI', amount: 29400 },
      ],
      costs: [
        { id: 'EXP-2026-061', party: 'BlueDart Express Logistics', category: 'Transport', paymentMode: 'Card', amount: 4250 },
      ],
    },
    '2026-03-09': {
      sales: [
        { id: 'INV-2026-0460', party: 'North Malabar Co-op Society', category: 'Appliances', paymentMode: 'Bank Transfer', amount: 86500 },
      ],
      costs: [
        { id: 'EXP-2026-083', party: 'Cochin Digital Wholesalers', category: 'Stock Purchase', paymentMode: 'RTGS', amount: 52000 },
      ],
    },
    '2026-03-21': {
      sales: [
        { id: 'INV-2026-0512', party: 'Arjun Menon', category: 'Dairy & Essentials', paymentMode: 'Cash', amount: 4820 },
      ],
      costs: [
        { id: 'EXP-2026-095', party: 'Staff Payroll March', category: 'Salaries', paymentMode: 'Bank Transfer', amount: 38500 },
      ],
    },
    '2026-04-05': {
      sales: [
        { id: 'INV-2026-0620', party: 'Calicut Electro Hub', category: 'POS Hardware', paymentMode: 'UPI', amount: 47250 },
      ],
      costs: [
        { id: 'EXP-2026-112', party: 'MG Road Commercial Rentals', category: 'Rent', paymentMode: 'Bank Transfer', amount: 28000 },
      ],
    },
    '2026-04-18': {
      sales: [
        { id: 'INV-2026-0699', party: 'Ramesh Varma', category: 'Electronics', paymentMode: 'Card', amount: 33050 },
      ],
      costs: [
        { id: 'EXP-2026-127', party: 'KSEB Electricity Board', category: 'Utilities', paymentMode: 'UPI', amount: 6890 },
      ],
    },
    '2026-05-14': {
      sales: [
        { id: 'INV-2026-0833', party: 'Malabar Hypermarket Pvt Ltd', category: 'POS Hardware', paymentMode: 'Bank Transfer', amount: 94200 },
      ],
      costs: [
        { id: 'EXP-2026-160', party: 'Malabar Tech Distributors', category: 'Stock Purchase', paymentMode: 'NEFT', amount: 61400 },
      ],
    },
    '2026-06-10': {
      sales: [
        { id: 'INV-2026-1015', party: 'Kannur Co-op Medicals', category: 'POS Hardware', paymentMode: 'UPI', amount: 55800 },
      ],
      costs: [
        { id: 'EXP-2026-198', party: 'MG Road Commercial Rentals', category: 'Rent', paymentMode: 'Bank Transfer', amount: 28000 },
        { id: 'EXP-2026-199', party: 'Office Maintenance AMC', category: 'Maintenance', paymentMode: 'Cash', amount: 5200 },
      ],
    },
    '2026-07-07': {
      sales: [
        { id: 'INV-2026-1211', party: 'Travancore Office Solutions', category: 'Computers & Laptops', paymentMode: 'Bank Transfer', amount: 112400 },
      ],
      costs: [
        { id: 'EXP-2026-225', party: 'North Kerala IT Agencies', category: 'Stock Purchase', paymentMode: 'RTGS', amount: 74500 },
      ],
    },
    '2026-08-15': {
      sales: [
        { id: 'INV-2026-1488', party: 'Walk-in Retail Customers', category: 'Electronics', paymentMode: 'UPI', amount: 68750 },
      ],
      costs: [
        { id: 'EXP-2026-269', party: 'Festival Campaign Ads', category: 'Marketing', paymentMode: 'Card', amount: 14500 },
        { id: 'EXP-2026-270', party: 'MG Road Commercial Rentals', category: 'Rent', paymentMode: 'Bank Transfer', amount: 28000 },
      ],
    },
    '2026-09-12': {
      sales: [
        { id: 'INV-2026-1724', party: 'Kochi Digital Systems Pvt Ltd', category: 'Electronics', paymentMode: 'Bank Transfer', amount: 79300 },
      ],
      costs: [
        { id: 'EXP-2026-304', party: 'KSEB Electricity Board', category: 'Utilities', paymentMode: 'UPI', amount: 7820 },
      ],
    },
    '2026-10-08': {
      sales: [
        { id: 'INV-2026-1955', party: 'North Malabar Co-op Society', category: 'Appliances', paymentMode: 'NEFT', amount: 124600 },
      ],
      costs: [
        { id: 'EXP-2026-341', party: 'Cochin Digital Wholesalers', category: 'Stock Purchase', paymentMode: 'RTGS', amount: 69800 },
      ],
    },
    '2026-10-25': {
      sales: [
        { id: 'INV-2026-2031', party: 'Fathima Traders & Bakery', category: 'Consumables', paymentMode: 'UPI', amount: 21450 },
      ],
      costs: [
        { id: 'EXP-2026-356', party: 'Transport & Freight', category: 'Transport', paymentMode: 'Cash', amount: 3900 },
      ],
    },
    '2026-11-04': {
      sales: [
        { id: 'INV-2026-2180', party: 'Malabar Gadget Direct', category: 'Electronics', paymentMode: 'UPI', amount: 48200 },
      ],
      costs: [
        { id: 'EXP-2026-378', party: 'MG Road Commercial Rentals', category: 'Rent', paymentMode: 'Bank Transfer', amount: 28000 },
      ],
    },
    '2026-11-18': {
      sales: [
        { id: 'INV-2026-2264', party: 'Ramesh Varma', category: 'Dairy & Essentials', paymentMode: 'Cash', amount: 9650 },
        { id: 'INV-2026-2265', party: 'Travancore Office Solutions', category: 'POS Hardware', paymentMode: 'Card', amount: 42320 },
      ],
      costs: [
        { id: 'EXP-2026-392', party: 'Southern Paper & Consumables', category: 'Supplies', paymentMode: 'UPI', amount: 40600 },
      ],
    },

    // ── 2026: December (rich day-by-day activity for current month) ──
    '2026-12-01': {
      sales: [
        { id: 'INV-2026-2440', party: 'Walk-in Customer', category: 'Dairy & Essentials', paymentMode: 'Cash', amount: 2480 },
      ],
      costs: [
        { id: 'EXP-2026-401', party: 'MG Road Commercial Rentals', category: 'Rent', paymentMode: 'Bank Transfer', amount: 28000 },
      ],
    },
    '2026-12-03': {
      sales: [
        { id: 'INV-2026-2454', party: 'Kochi Digital Systems Pvt Ltd', category: 'Dairy & Essentials', paymentMode: 'UPI', amount: 7600.1 },
      ],
      costs: [
        { id: 'EXP-2026-405', party: 'Cochin Digital Wholesalers', category: 'Stock Purchase', paymentMode: 'RTGS', amount: 45000 },
      ],
    },
    '2026-12-04': {
      sales: [
        { id: 'INV-2026-2458', party: 'Sreejith Nair', category: 'Electronics', paymentMode: 'UPI', amount: 18450 },
      ],
      costs: [
        { id: 'EXP-2026-408', party: 'Malabar Tech Distributors', category: 'Stock Purchase', paymentMode: 'Bank Transfer', amount: 19200 },
      ],
    },
    '2026-12-06': {
      sales: [
        { id: 'INV-2026-2460', party: 'Ramesh Varma', category: 'Mobile Phones', paymentMode: 'UPI', amount: 38999 },
      ],
      costs: [
        { id: 'EXP-2026-411', party: 'City Courier Services', category: 'Transport', paymentMode: 'Cash', amount: 1450 },
      ],
    },
    '2026-12-08': {
      sales: [
        { id: 'INV-2026-2471', party: 'Kochi Digital Systems Pvt Ltd', category: 'Mobile Phones', paymentMode: 'Bank Transfer', amount: 40018.52 },
        { id: 'INV-2026-2472', party: 'Walk-in Customer', category: 'Consumables', paymentMode: 'Cash', amount: 1769 },
      ],
      costs: [
        { id: 'EXP-2026-416', party: 'KSEB Electricity Board', category: 'Utilities', paymentMode: 'UPI', amount: 7640 },
      ],
    },
    '2026-12-09': {
      sales: [
        { id: 'INV-2026-2479', party: 'North Malabar Co-op Society', category: 'LED TV', paymentMode: 'Credit', amount: 112000 },
      ],
      costs: [],
    },
    '2026-12-10': {
      sales: [
        { id: 'INV-2026-2483', party: 'Malabar Gadget Direct', category: 'POS Hardware', paymentMode: 'UPI', amount: 28400 },
      ],
      costs: [
        { id: 'EXP-2026-421', party: 'Pantry & Tea Expenses', category: 'Office Expenses', paymentMode: 'Cash', amount: 1850 },
      ],
    },
    '2026-12-12': {
      sales: [
        { id: 'INV-2026-2488', party: 'Travancore Office Solutions', category: 'Computers & Laptops', paymentMode: 'Card', amount: 134000.8 },
      ],
      costs: [
        { id: 'EXP-2026-425', party: 'Broadband Fiber Plan', category: 'Utilities', paymentMode: 'Card', amount: 2499 },
      ],
    },
    '2026-12-14': {
      sales: [
        { id: 'INV-2026-2495', party: 'Malabar Gadget Direct', category: 'Consumables', paymentMode: 'Credit', amount: 11887.68 },
      ],
      costs: [
        { id: 'EXP-2026-429', party: 'Printer Toner & Labels', category: 'Maintenance', paymentMode: 'UPI', amount: 3200 },
      ],
    },
    '2026-12-16': {
      sales: [
        { id: 'INV-2026-2501', party: 'Anjali Menon', category: 'Dairy & Essentials', paymentMode: 'UPI', amount: 4620 },
        { id: 'INV-2026-2502', party: 'Metro Care Pharmacy', category: 'POS Hardware', paymentMode: 'Card', amount: 14660 },
      ],
      costs: [],
    },
    '2026-12-17': {
      sales: [
        { id: 'INV-2026-3128', party: 'Malabar Hypermarket Pvt Ltd', category: 'POS Hardware', paymentMode: 'UPI', amount: 43600 },
        { id: 'INV-2026-3127', party: 'Arjun Menon', category: 'Dairy & Essentials', paymentMode: 'Cash', amount: 1256 },
        { id: 'INV-2026-3126', party: 'Fathima Traders & Bakery', category: 'LED TV', paymentMode: 'Card', amount: 26500 },
      ],
      costs: [
        { id: 'EXP-2026-435', party: 'Local Freight Delivery', category: 'Transport', paymentMode: 'Cash', amount: 2800 },
      ],
    },
    '2026-12-19': {
      sales: [
        { id: 'INV-2026-3142', party: 'Deepak Krishnan', category: 'Mobile Phones', paymentMode: 'Card', amount: 33050 },
      ],
      costs: [
        { id: 'EXP-2026-441', party: 'Housekeeping Services', category: 'Maintenance', paymentMode: 'Cash', amount: 4500 },
      ],
    },
    '2026-12-21': {
      sales: [
        { id: 'INV-2026-3159', party: 'Walk-in Customer', category: 'Consumables', paymentMode: 'UPI', amount: 5307 },
      ],
      costs: [
        { id: 'EXP-2026-447', party: 'Southern Paper & Consumables', category: 'Supplies', paymentMode: 'Bank Transfer', amount: 11200 },
      ],
    },
    '2026-12-23': {
      sales: [
        { id: 'INV-2026-3174', party: 'SeaView Residency', category: 'LED TV', paymentMode: 'Bank Transfer', amount: 55932 },
        { id: 'INV-2026-3175', party: 'Walk-in Customer', category: 'Dairy & Essentials', paymentMode: 'Cash', amount: 980 },
      ],
      costs: [],
    },
    '2026-12-25': {
      sales: [
        { id: 'INV-2026-3188', party: 'Christmas Retail Walk-ins', category: 'Electronics', paymentMode: 'UPI', amount: 29450 },
      ],
      costs: [
        { id: 'EXP-2026-455', party: 'Store Fest Decor', category: 'Marketing', paymentMode: 'Cash', amount: 3650 },
      ],
    },
    '2026-12-26': {
      sales: [
        { id: 'INV-2026-3194', party: 'Lakshmi Pillai', category: 'Computers & Laptops', paymentMode: 'Card', amount: 56780 },
        { id: 'INV-2026-3195', party: 'Walk-in Customer', category: 'Dairy & Essentials', paymentMode: 'UPI', amount: 1420.5 },
      ],
      costs: [
        { id: 'EXP-2026-459', party: 'Courier Dispatch Charges', category: 'Transport', paymentMode: 'UPI', amount: 1180 },
      ],
    },
  },
};

export function getCalendarEntriesForBranch(branchId) {
  if (!branchId || branchId === 'ALL') {
    const merged = {};
    Object.values(CALENDAR_DATA_BY_BRANCH).forEach((branchDates) => {
      Object.entries(branchDates).forEach(([dateKey, dayData]) => {
        if (!merged[dateKey]) {
          merged[dateKey] = { sales: [], costs: [] };
        }
        merged[dateKey].sales.push(...(dayData.sales || []));
        merged[dateKey].costs.push(...(dayData.costs || []));
      });
    });
    return merged;
  }
  return CALENDAR_DATA_BY_BRANCH[branchId] || {};
}
