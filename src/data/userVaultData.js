import { getDefaultPermissionsForRole } from './permissionsData';

export const INITIAL_USER_ACCOUNTS = [
  // Staff (1)
  {
    id: 'EMP-1003',
    name: 'Rahul Krishnan',
    role: 'Staff',
    branch: 'Main Store',
    email: 'rahul.k@skyebyte.in',
    phone: '+91 98951 44003',
    salary: 22000,
    salaryType: 'Monthly Wage',
    joined: '2024-05-06',
    avatarBg: '#1e3a8a',
    permissions: getDefaultPermissionsForRole('Staff'),
  },

  // Accountant (1)
  {
    id: 'EMP-1002',
    name: 'Meera Nair',
    role: 'Accountant',
    branch: 'Main Store',
    email: 'meera.nair@skyebyte.in',
    phone: '+91 98472 33002',
    salary: 38000,
    salaryType: 'Monthly Wage',
    joined: '2023-01-10',
    avatarBg: '#0369a1',
    permissions: getDefaultPermissionsForRole('Accountant'),
  },

  // HR (1)
  {
    id: 'EMP-1005',
    name: 'Safwan P K',
    role: 'HR',
    branch: 'Main Store',
    email: 'safwan.hr@skyebyte.in',
    phone: '+91 98470 11005',
    salary: 46000,
    salaryType: 'Monthly Wage',
    joined: '2023-04-12',
    avatarBg: '#6d28d9',
    permissions: getDefaultPermissionsForRole('HR'),
  },
];

export const INITIAL_USER_DOCUMENTS = [
  {
    id: 'DOC-01',
    employeeName: 'Meera Nair',
    branch: 'Main Store',
    employeeId: 'EMP-1002',
    documentName: 'BCom & CA Inter Certificate.pdf',
    category: 'Educational Certificates',
    uploadedDate: '2023-01-10',
    uploadedBy: 'Safwan P K',
  },
  {
    id: 'DOC-02',
    employeeName: 'Rahul Krishnan',
    branch: 'Main Store',
    employeeId: 'EMP-1003',
    documentName: 'Rental Agreement - Kannur.pdf',
    category: 'Address Proof',
    uploadedDate: '2024-05-06',
    uploadedBy: 'Safwan P K',
  },
  {
    id: 'DOC-03',
    employeeName: 'Safwan P K',
    branch: 'Main Store',
    employeeId: 'EMP-1005',
    documentName: 'Offer Letter - Safwan P K.pdf',
    category: 'Offer Letters',
    uploadedDate: '2023-04-12',
    uploadedBy: 'Admin',
  },
];
