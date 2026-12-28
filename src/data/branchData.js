export const COUNTRY_STATES_MAP = {
  India: [
    'Kerala',
    'Andhra Pradesh',
    'Arunachal Pradesh',
    'Assam',
    'Bihar',
    'Chhattisgarh',
    'Goa',
    'Gujarat',
    'Haryana',
    'Himachal Pradesh',
    'Jharkhand',
    'Karnataka',
    'Madhya Pradesh',
    'Maharashtra',
    'Manipur',
    'Meghalaya',
    'Mizoram',
    'Nagaland',
    'Odisha',
    'Punjab',
    'Rajasthan',
    'Sikkim',
    'Tamil Nadu',
    'Telangana',
    'Tripura',
    'Uttar Pradesh',
    'Uttarakhand',
    'West Bengal',
    'Andaman and Nicobar Islands',
    'Chandigarh',
    'Dadra and Nagar Haveli and Daman and Diu',
    'Delhi',
    'Jammu and Kashmir',
    'Ladakh',
    'Lakshadweep',
    'Puducherry',
  ],
  'United Arab Emirates': [
    'Abu Dhabi',
    'Dubai',
    'Sharjah',
    'Ajman',
    'Umm Al Quwain',
    'Ras Al Khaimah',
    'Fujairah',
  ],
  'United States': [
    'California',
    'New York',
    'Texas',
    'Florida',
    'Illinois',
    'Washington',
    'New Jersey',
  ],
  'United Kingdom': ['England', 'Scotland', 'Wales', 'Northern Ireland'],
  'Saudi Arabia': ['Riyadh', 'Makkah', 'Eastern Province', 'Madinah', 'Asir'],
  Qatar: ['Doha', 'Al Rayyan', 'Al Wakrah', 'Al Khor'],
  Oman: ['Muscat', 'Dhofar', 'Al Batinah North', 'Ad Dakhiliyah'],
};

export const COUNTRIES = Object.keys(COUNTRY_STATES_MAP);

const COUNTRY_FIELD_META = {
  India: {
    stateLabel: 'State',
    pincodeLabel: 'Pincode',
    pincodePlaceholder: 'e.g. 682016',
    pincodeMaxLength: 6,
    taxLabel: 'Tax No (GSTIN / VAT)',
    taxPlaceholder: 'e.g. 32AABCS1429B1Z5',
    ifscLabel: 'IFSC Code',
  },
  'United Arab Emirates': {
    stateLabel: 'Emirate',
    pincodeLabel: 'Postal / ZIP Code',
    pincodePlaceholder: 'e.g. 00000',
    pincodeMaxLength: 12,
    taxLabel: 'VAT TRN / Tax ID',
    taxPlaceholder: 'e.g. AE-100294810200003',
    ifscLabel: 'IFSC / Routing Code',
  },
  'United States': {
    stateLabel: 'State',
    pincodeLabel: 'Postal / ZIP Code',
    pincodePlaceholder: 'e.g. 10001',
    pincodeMaxLength: 10,
    taxLabel: 'VAT TRN / Tax ID',
    taxPlaceholder: 'e.g. US-EIN-84-1928374',
    ifscLabel: 'IFSC / Routing Code',
  },
};

const DEFAULT_COUNTRY_FIELD_META = {
  stateLabel: 'Province / State',
  pincodeLabel: 'Postal / ZIP Code',
  pincodePlaceholder: 'e.g. SW1A 1AA',
  pincodeMaxLength: 12,
  taxLabel: 'VAT TRN / Tax ID',
  taxPlaceholder: 'e.g. TAX-1002948102',
  ifscLabel: 'IFSC / Routing Code',
};

export function getCountryFieldMeta(country = 'India') {
  return COUNTRY_FIELD_META[country] || DEFAULT_COUNTRY_FIELD_META;
}

export function getDefaultStateForCountry(country = 'India') {
  const states = COUNTRY_STATES_MAP[country] || [];
  if (country === 'India' && states.includes('Kerala')) return 'Kerala';
  return states[0] || '';
}

export const PINCODE_DIRECTORY = {
  India: {
    '682011': { address: 'Marine Drive, Ernakulam, Kochi, Kerala - 682011', state: 'Kerala' },
    '682016': { address: 'MG Road, Ernakulam, Kochi, Kerala - 682016', state: 'Kerala' },
    '682031': { address: 'Marine Drive, Ernakulam, Kochi, Kerala - 682031', state: 'Kerala' },
    '670001': { address: 'Fort Road, Near City Centre, Kannur, Kerala - 670001', state: 'Kerala' },
    '670325': { address: 'Mattool North, Kannur, Kerala - 670325', state: 'Kerala' },
    '673004': { address: 'Mavoor Road, Arayidathupalam, Kozhikode, Kerala - 673004', state: 'Kerala' },
    '695001': { address: 'MG Road, Statue Junction, Thiruvananthapuram, Kerala - 695001', state: 'Kerala' },
    '680001': { address: 'Swaraj Round, Thrissur, Kerala - 680001', state: 'Kerala' },
    '560001': { address: 'MG Road, Bengaluru, Karnataka - 560001', state: 'Karnataka' },
    '600001': { address: 'Parrys, Chennai, Tamil Nadu - 600001', state: 'Tamil Nadu' },
    '400001': { address: 'Fort, Mumbai, Maharashtra - 400001', state: 'Maharashtra' },
    '110001': { address: 'Connaught Place, New Delhi, Delhi - 110001', state: 'Delhi' },
  },
  'United States': {
    '10001': { address: 'Manhattan, New York, NY 10001', state: 'New York' },
    '90001': { address: 'Los Angeles, California 90001', state: 'California' },
  },
  'United Arab Emirates': {
    '00000': { address: 'Sheikh Zayed Road, Business Bay, Dubai', state: 'Dubai' },
  },
  'United Kingdom': {
    'SW1A 1AA': { address: 'Westminster, London, England SW1A 1AA', state: 'England' },
  },
  'Saudi Arabia': {
    '11564': { address: 'Olaya District, Riyadh 11564', state: 'Riyadh' },
  },
  Qatar: {
    '0000': { address: 'West Bay, Doha', state: 'Doha' },
  },
  Oman: {
    '100': { address: 'Ruwi, Muscat 100', state: 'Muscat' },
  },
};

function matchCountryState(country, rawState = '') {
  const states = COUNTRY_STATES_MAP[country] || [];
  const normalized = rawState.trim().toLowerCase();
  if (!normalized) return '';
  const direct = states.find((s) => s.toLowerCase() === normalized);
  if (direct) return direct;
  if (country === 'India' && normalized.includes('delhi')) return 'Delhi';
  return states.find((s) => normalized.includes(s.toLowerCase())) || '';
}

export function resolveLocationByPincode(country = 'India', pincode = '') {
  const cleanCode = String(pincode).trim().toUpperCase();
  if (!cleanCode) return { found: false };
  const countryBook = PINCODE_DIRECTORY[country] || {};
  const match = countryBook[cleanCode];
  if (match) {
    return {
      found: true,
      address: match.address,
      state: match.state,
      source: 'local',
    };
  }
  return { found: false };
}

export async function lookupLocationByPincode(country = 'India', pincode = '', signal) {
  const cleanCode = String(pincode).trim();
  const local = resolveLocationByPincode(country, cleanCode);
  if (local.found) return local;

  if (country !== 'India' || !/^\d{6}$/.test(cleanCode)) {
    return { found: false };
  }

  try {
    const res = await fetch(`https://api.postalpincode.in/pincode/${cleanCode}`, { signal });
    if (!res.ok) return { found: false };
    const payload = await res.json();
    const record = Array.isArray(payload) ? payload[0] : null;
    const postOffice =
      record?.Status === 'Success' && Array.isArray(record.PostOffice)
        ? record.PostOffice[0]
        : null;
    if (!postOffice) return { found: false };

    const parts = [
      postOffice.Name,
      postOffice.Block && postOffice.Block !== 'NA' ? postOffice.Block : '',
      postOffice.District,
      postOffice.State,
    ].filter(Boolean);
    const resolvedState = matchCountryState('India', postOffice.State);
    return {
      found: true,
      address: `${parts.join(', ')} - ${cleanCode}`,
      state: resolvedState,
      source: 'api',
    };
  } catch {
    return { found: false };
  }
}

export const DEFAULT_STORE_ID = 'br-main';

export const DEFAULT_STORE = {
  id: DEFAULT_STORE_ID,
  branchCode: 'SB-MAIN-01',
  name: 'Main Store',
  country: 'India',
  state: 'Kerala',
  city: 'Kochi',
  pincode: '682016',
  address: 'SkyeByte Corporate Tower, MG Road, Kochi, Kerala 682016',
  contactNumber: '+91 484 235 8810',
  phone: '+91 484 235 8810',
  email: 'admin@skyebyte.in',
  taxNumber: '32AABCS4821K1Z9',
  gstin: '32AABCS4821K1Z9',
  bankDetails: {
    bankName: 'HDFC Bank',
    accountHolderName: 'SKYOBYTE RETAIL PVT LTD',
    accountNumber: '50200048192834',
    ifscCode: 'HDFC0000020',
    bankBranch: 'MG Road Branch, Kochi',
  },
  upiDetails: {
    upiId: 'skyebyte@okicici',
    upiNumber: '+91 484 235 8810',
    upiQr: '',
  },
};

export const FALLBACK_BRANCHES = [DEFAULT_STORE];

export function normalizeBranchRecord(branch) {
  const bankDetails = branch.bankDetails || {
    bankName: branch.bankName || '',
    accountHolderName: branch.accountHolderName || 'SKYOBYTE RETAIL PVT LTD',
    accountNumber: branch.accountNumber || '',
    ifscCode: branch.ifscCode || '',
    bankBranch: branch.bankBranch || '',
  };

  const upiDetails = branch.upiDetails || {
    upiId: branch.upiId || '',
    upiNumber: branch.upiNumber || branch.contactNumber || branch.phone || '',
    upiQr: branch.upiQr || '',
  };

  return {
    ...branch,
    country: branch.country || 'India',
    state: branch.state || getDefaultStateForCountry(branch.country || 'India'),
    pincode: branch.pincode || '',
    contactNumber: branch.contactNumber || branch.phone || '',
    phone: branch.phone || branch.contactNumber || '',
    taxNumber: branch.taxNumber || branch.gstin || '',
    gstin: branch.gstin || branch.taxNumber || '',
    bankName: bankDetails.bankName,
    accountNumber: bankDetails.accountNumber,
    ifscCode: bankDetails.ifscCode,
    upiId: upiDetails.upiId,
    bankDetails,
    upiDetails,
  };
}
