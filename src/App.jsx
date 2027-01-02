import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ErpProvider } from './context/ErpContext';
import Topbar from './components/Topbar';
import Sidebar from './components/Sidebar';

import Default from './components/Pages/Default';
import BranchListView from './components/BranchListView';
// Dashboard
import Dashboard from './components/Pages/Dashboard';
import Notepad from './components/Pages/Notepad';
import WhatsappHub from './components/Pages/WhatsappHub';

// Purchase Management
import PurchaseEntry from './components/Pages/PurchaseEntry';
import PurchaseInvoice from './components/Pages/PurchaseInvoice';
import PurchaseReturn from './components/Pages/PurchaseReturn';

// Sales & Billing
import NewBill from './components/Pages/NewBill';
import SalesInvoices from './components/Pages/SalesInvoices';
import SalesReturns from './components/Pages/SalesReturns';
import Quotations from './components/Pages/Quotations';
import Delivery from './components/Pages/Delivery';

// Inventory Management
import ProductMaster from './components/Pages/ProductMaster';
import ProductCategories from './components/Pages/ProductCategories';
import BrandManagement from './components/Pages/BrandManagement';
import UnitsManagement from './components/Pages/UnitsManagement';
import HsnSacCodes from './components/Pages/HsnSacCodes';
import BarcodeManagement from './components/Pages/BarcodeManagement';
import SerialNumberTracking from './components/Pages/SerialNumberTracking';
import BatchManagement from './components/Pages/BatchManagement';
import StockIn from './components/Pages/StockIn';
import StockEntry from './components/Pages/StockEntry';
import StockOut from './components/Pages/StockOut';
import StockAdjustment from './components/Pages/StockAdjustment';
import WarehouseManagement from './components/Pages/WarehouseManagement';
import LowStockAlerts from './components/Pages/LowStockAlerts';
import ExpiryManagement from './components/Pages/ExpiryManagement';
import StockValuation from './components/Pages/StockValuation';
import PhysicalStockVerification from './components/Pages/PhysicalStockVerification';

// Accounts & Finance
import AccountingDashboard from './components/Pages/AccountingDashboard';
import BusinessOverviewView from './components/BusinessOverviewView';
import ChartOfAccounts from './components/Pages/ChartOfAccounts';
import CashBook from './components/Pages/CashBook';
import BankBook from './components/Pages/BankBook';
import DayBook from './components/Pages/DayBook';
import GeneralLedger from './components/Pages/GeneralLedger';
import JournalEntry from './components/Pages/JournalEntry';
import ContraEntry from './components/Pages/ContraEntry';
import PaymentVoucher from './components/Pages/PaymentVoucher';
import ReceiptVoucher from './components/Pages/ReceiptVoucher';
import DebitVoucher from './components/Pages/DebitVoucher';
import CreditVoucher from './components/Pages/CreditVoucher';
import BankReconciliation from './components/Pages/BankReconciliation';
import AccountsReceivable from './components/Pages/AccountsReceivable';
import AccountsPayable from './components/Pages/AccountsPayable';
import ProfitLoss from './components/Pages/ProfitLoss';
import BalanceSheet from './components/Pages/BalanceSheet';
import TrialBalance from './components/Pages/TrialBalance';
import CashFlowStatement from './components/Pages/CashFlowStatement';
import CostCentre from './components/Pages/CostCentre';
import BudgetManagement from './components/Pages/BudgetManagement';

// GST & Tax Management
import GstDashboard from './components/Pages/GstDashboard';
import GstRegistrationDetails from './components/Pages/GstRegistrationDetails';
import CgstSgstIgst from './components/Pages/CgstSgstIgst';
import GstSalesRegister from './components/Pages/GstSalesRegister';
import GstPurchaseRegister from './components/Pages/GstPurchaseRegister';
import Gstr1Reports from './components/Pages/Gstr1Reports';
import Gstr3bSummary from './components/Pages/Gstr3bSummary';
import HsnSummary from './components/Pages/HsnSummary';
import InputTaxCredit from './components/Pages/InputTaxCredit';
import ReverseCharge from './components/Pages/ReverseCharge';
import EInvoice from './components/Pages/EInvoice';
import EWayBill from './components/Pages/EWayBill';
import GstReconciliation from './components/Pages/GstReconciliation';
import TaxReports from './components/Pages/TaxReports';

// Customer Management
import CustomerList from './components/Pages/CustomerList';
import AddCustomer from './components/Pages/AddCustomer';
import CustomerGroups from './components/Pages/CustomerGroups';
import CustomerLedger from './components/Pages/CustomerLedger';
import CustomerOutstanding from './components/Pages/CustomerOutstanding';
import CreditLimit from './components/Pages/CreditLimit';
import CustomerPaymentHistory from './components/Pages/CustomerPaymentHistory';
import CustomerFollowUp from './components/Pages/CustomerFollowUp';
import CustomerStatements from './components/Pages/CustomerStatements';

// Supplier Management
import SupplierList from './components/Pages/SupplierList';
import AddSupplier from './components/Pages/AddSupplier';
import SupplierGroups from './components/Pages/SupplierGroups';
import SupplierLedger from './components/Pages/SupplierLedger';
import OutstandingPayments from './components/Pages/OutstandingPayments';
import SupplierHistory from './components/Pages/SupplierHistory';

// Expense Management
import AddExpense from './components/Pages/AddExpense';
import ExpenseCategories from './components/Pages/ExpenseCategories';
import OfficeExpenses from './components/Pages/OfficeExpenses';
import SalaryExpenses from './components/Pages/SalaryExpenses';
import TransportExpenses from './components/Pages/TransportExpenses';
import RentElectricity from './components/Pages/RentElectricity';
import MaintenanceExpenses from './components/Pages/MaintenanceExpenses';
import ExpenseApproval from './components/Pages/ExpenseApproval';

// Banking & Payments
import BankAccounts from './components/Pages/BankAccounts';
import CashAccounts from './components/Pages/CashAccounts';
import UpiTransactions from './components/Pages/UpiTransactions';
import CashDeposit from './components/Pages/CashDeposit';
import CashWithdrawal from './components/Pages/CashWithdrawal';
import FundTransfer from './components/Pages/FundTransfer';
import ChequeManagement from './components/Pages/ChequeManagement';
import PaymentGateway from './components/Pages/PaymentGateway';
import PaymentReconciliation from './components/Pages/PaymentReconciliation';

// Employee Management
import EmployeeDetails from './components/Pages/EmployeeDetails';
import AddEmployee from './components/Pages/AddEmployee';
import DepartmentManagement from './components/Pages/DepartmentManagement';
import DesignationManagement from './components/Pages/DesignationManagement';
import Attendance from './components/Pages/Attendance';
import BiometricAttendance from './components/Pages/BiometricAttendance';
import LeaveManagement from './components/Pages/LeaveManagement';
import ShiftManagement from './components/Pages/ShiftManagement';
import Payroll from './components/Pages/Payroll';
import SalaryStructure from './components/Pages/SalaryStructure';
import SalaryAdvance from './components/Pages/SalaryAdvance';
import SalarySlip from './components/Pages/SalarySlip';
import IncentivesCommission from './components/Pages/IncentivesCommission';
import EmployeePerformance from './components/Pages/EmployeePerformance';
import EmployeeDocuments from './components/Pages/EmployeeDocuments';
import ResignationExit from './components/Pages/ResignationExit';
import TechnicianInfo from './components/Pages/TechnicianInfo';
import Transactions from './components/Pages/Transactions';

// Reports & Analytics
import SalesReports from './components/Pages/SalesReports';
import PurchaseReports from './components/Pages/PurchaseReports';
import ProfitReports from './components/Pages/ProfitReports';
import BalanceReport from './components/Pages/BalanceReport';
import GstReports from './components/Pages/GstReports';
import StockReports from './components/Pages/StockReports';
import CustomerReports from './components/Pages/CustomerReports';
import SupplierReports from './components/Pages/SupplierReports';
import ExpenseReports from './components/Pages/ExpenseReports';
import CashFlowReports from './components/Pages/CashFlowReports';
import CalendarView from './components/Pages/CalendarView';
import OutstandingReports from './components/Pages/OutstandingReports';
import EmployeeReports from './components/Pages/EmployeeReports';
import ProductWiseProfit from './components/Pages/ProductWiseProfit';
import PeriodicReports from './components/Pages/PeriodicReports';
import CustomReportBuilder from './components/Pages/CustomReportBuilder';
import ExcelPdfExport from './components/Pages/ExcelPdfExport';

// Footer Logs
import LoginLogs from './components/Pages/LoginLogs';

// User & Permission Management
import UserAccounts from './components/Pages/UserAccounts';
import CreateUser from './components/Pages/CreateUser';
import EditUser from './components/Pages/EditUser';
import AssignRole from './components/Pages/AssignRole';
import CustomPermissions from './components/Pages/CustomPermissions';
import ModuleAccess from './components/Pages/ModuleAccess';
import LoginHistory from './components/Pages/LoginHistory';
import ActiveSessions from './components/Pages/ActiveSessions';
import PasswordReset from './components/Pages/PasswordReset';
import TwoFactorAuth from './components/Pages/TwoFactorAuth';
import UserActivityTracking from './components/Pages/UserActivityTracking';

// Approval Management
import InvoiceApproval from './components/Pages/InvoiceApproval';
import PurchaseApproval from './components/Pages/PurchaseApproval';
import DiscountApproval from './components/Pages/DiscountApproval';
import StockAdjustmentApproval from './components/Pages/StockAdjustmentApproval';
import PaymentApproval from './components/Pages/PaymentApproval';
import CreditLimitApproval from './components/Pages/CreditLimitApproval';
import CancellationApproval from './components/Pages/CancellationApproval';

// Settings & Configuration
import CompanyProfile from './components/Pages/CompanyProfile';
import LogoBranding from './components/Pages/LogoBranding';
import GstSettings from './components/Pages/GstSettings';
import InvoiceSettings from './components/Pages/InvoiceSettings';
import InvoiceNumberSeries from './components/Pages/InvoiceNumberSeries';
import FinancialYear from './components/Pages/FinancialYear';
import TaxConfiguration from './components/Pages/TaxConfiguration';
import PaymentMethods from './components/Pages/PaymentMethods';
import CurrencySettings from './components/Pages/CurrencySettings';
import BarcodeSettings from './components/Pages/BarcodeSettings';
import PrinterSettings from './components/Pages/PrinterSettings';
import ThermalPrinter from './components/Pages/ThermalPrinter';
import A4InvoiceTemplate from './components/Pages/A4InvoiceTemplate';
import WhatsappIntegration from './components/Pages/WhatsappIntegration';
import EmailConfiguration from './components/Pages/EmailConfiguration';
import NotificationSettings from './components/Pages/NotificationSettings';
import DataImportExport from './components/Pages/DataImportExport';
import BackupRestore from './components/Pages/BackupRestore';
import OfflineSyncSettings from './components/Pages/OfflineSyncSettings';
import ApiIntegrations from './components/Pages/ApiIntegrations';

export default function App() {
  const [loggedOut, setLoggedOut] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (loggedOut) {
    return (
      <div className="app-shell" style={{ alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
        <div className="pos-card" style={{ maxWidth: '400px', width: '100%', textAlign: 'center' }}>
          <h2 className="card-title">Signed Out of SkyeByte ERP</h2>
          <p className="card-subtitle" style={{ margin: '8px 0 16px' }}>
            Your admin session has been closed.
          </p>
          <button type="button" className="pos-btn pos-btn-primary" onClick={() => setLoggedOut(false)}>
            Sign Back In
          </button>
        </div>
      </div>
    );
  }

  return (
    <ErpProvider>
      <BrowserRouter>
        <div className="app-shell">
          <Topbar
            mobileMenuOpen={mobileMenuOpen}
            setMobileMenuOpen={setMobileMenuOpen}
            onLogout={() => {
              setMobileMenuOpen(false);
              setLoggedOut(true);
            }}
          />
          <div className="app-layout">
            <Sidebar
              mobileOpen={mobileMenuOpen}
              onClose={() => setMobileMenuOpen(false)}
            />

            <main className="main-content">
              <Routes>
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/dashboard/overview" element={<BusinessOverviewView />} />
                <Route path="/notepad" element={<Notepad />} />
                <Route path="/whatsapp" element={<WhatsappHub />} />

                {/* Purchase Management */}
                <Route path="/purchase/entry" element={<PurchaseEntry />} />
                <Route path="/purchase/invoice" element={<PurchaseInvoice />} />
                <Route path="/purchase/return" element={<PurchaseReturn />} />
                <Route path="/purchase/return/new" element={<Default />} />

                {/* Sales & Billing */}
                <Route path="/sales/new-bill" element={<NewBill />} />
                <Route path="/sales/invoices" element={<SalesInvoices />} />
                <Route path="/sales/returns" element={<SalesReturns />} />
                <Route path="/sales/quotations" element={<Quotations />} />
                <Route path="/sales/delivery" element={<Delivery />} />

                {/* Inventory Management */}
                <Route path="/inventory/product-master" element={<ProductMaster />} />
                <Route path="/inventory/stock-entry" element={<StockEntry />} />
                <Route path="/inventory/categories" element={<ProductCategories />} />
                <Route path="/inventory/brands" element={<BrandManagement />} />
                <Route path="/inventory/units" element={<UnitsManagement />} />
                <Route path="/inventory/hsn-sac" element={<HsnSacCodes />} />
                <Route path="/inventory/barcodes" element={<BarcodeManagement />} />
                <Route path="/inventory/serial-numbers" element={<SerialNumberTracking />} />
                <Route path="/inventory/batches" element={<BatchManagement />} />
                <Route path="/inventory/stock-in" element={<StockIn />} />
                <Route path="/inventory/stock-out" element={<StockOut />} />
                <Route path="/inventory/stock-adjustment" element={<StockAdjustment />} />
                <Route path="/inventory/stock-transfer" element={<Navigate to="/inventory/product-master" replace />} />
                <Route path="/inventory/branch-stock" element={<Navigate to="/inventory/product-master" replace />} />
                <Route path="/inventory/warehouses" element={<WarehouseManagement />} />
                <Route path="/inventory/low-stock" element={<LowStockAlerts />} />
                <Route path="/inventory/expiry" element={<ExpiryManagement />} />
                <Route path="/inventory/valuation" element={<StockValuation />} />
                <Route path="/inventory/physical-verification" element={<PhysicalStockVerification />} />

                {/* Accounts & Finance */}
                <Route path="/accounts/dashboard" element={<AccountingDashboard />} />
                <Route path="/accounts/dashboard/overview" element={<BusinessOverviewView />} />
                <Route path="/accounts/chart-of-accounts" element={<ChartOfAccounts />} />
                <Route path="/accounts/cash-book" element={<CashBook />} />
                <Route path="/accounts/bank-book" element={<BankBook />} />
                <Route path="/accounts/day-book" element={<DayBook />} />
                <Route path="/accounts/general-ledger" element={<GeneralLedger />} />
                <Route path="/accounts/journal-entry" element={<JournalEntry />} />
                <Route path="/accounts/contra-entry" element={<ContraEntry />} />
                <Route path="/accounts/payment-voucher" element={<PaymentVoucher />} />
                <Route path="/accounts/receipt-voucher" element={<ReceiptVoucher />} />
                <Route path="/accounts/debit-voucher" element={<DebitVoucher />} />
                <Route path="/accounts/credit-voucher" element={<CreditVoucher />} />
                <Route path="/accounts/bank-reconciliation" element={<BankReconciliation />} />
                <Route path="/accounts/receivable" element={<AccountsReceivable />} />
                <Route path="/accounts/payable" element={<AccountsPayable />} />
                <Route path="/accounts/profit-loss" element={<ProfitLoss />} />
                <Route path="/accounts/balance-sheet" element={<BalanceSheet />} />
                <Route path="/accounts/trial-balance" element={<TrialBalance />} />
                <Route path="/accounts/cash-flow" element={<CashFlowStatement />} />
                <Route path="/accounts/cost-centre" element={<CostCentre />} />
                <Route path="/accounts/budget" element={<BudgetManagement />} />

                {/* GST & Tax Management */}
                <Route path="/gst/dashboard" element={<Default />} />
                <Route path="/gst/registration" element={<Default />} />
                <Route path="/gst/tax-rates" element={<Default />} />
                <Route path="/gst/sales-register" element={<Default />} />
                <Route path="/gst/purchase-register" element={<Default />} />
                <Route path="/gst/gstr-1" element={<Default />} />
                <Route path="/gst/gstr-3b" element={<Default />} />
                <Route path="/gst/hsn-summary" element={<Default />} />
                <Route path="/gst/itc" element={<Default />} />
                <Route path="/gst/rcm" element={<Default />} />
                <Route path="/gst/e-invoice" element={<Default />} />
                <Route path="/gst/e-way-bill" element={<Default />} />
                <Route path="/gst/reconciliation" element={<Default />} />
                <Route path="/gst/tax-reports" element={<Default />} />

                {/* Customer Management (CRM) */}
                <Route path="/customers/list" element={<CustomerList />} />
                <Route path="/customers/add" element={<AddCustomer />} />


                {/* Supplier Management */}
                <Route path="/suppliers/list" element={<SupplierList />} />
                <Route path="/suppliers/add" element={<AddSupplier />} />
                
                {/* Expense Management */}
                <Route path="/expenses" element={<ExpenseReports />} />
                <Route path="/expenses/add" element={<AddExpense />} />
                <Route path="/expenses/categories" element={<ExpenseCategories />} />
                <Route path="/expenses/office" element={<OfficeExpenses />} />
                <Route path="/expenses/salary" element={<SalaryExpenses />} />
                <Route path="/expenses/transport" element={<TransportExpenses />} />
                <Route path="/expenses/rent-electricity" element={<RentElectricity />} />
                <Route path="/expenses/maintenance" element={<MaintenanceExpenses />} />
                <Route path="/expenses/approval" element={<ExpenseApproval />} />
                <Route path="/expenses/reports" element={<ExpenseReports />} />

                {/* Banking & Payments */}
                <Route path="/banking/bank-accounts" element={<BankAccounts />} />
                <Route path="/banking/cash-accounts" element={<CashAccounts />} />
                <Route path="/banking/upi" element={<UpiTransactions />} />
                <Route path="/banking/cash-deposit" element={<CashDeposit />} />
                <Route path="/banking/cash-withdrawal" element={<CashWithdrawal />} />
                <Route path="/banking/fund-transfer" element={<FundTransfer />} />
                <Route path="/banking/cheques" element={<ChequeManagement />} />
                <Route path="/banking/gateway" element={<PaymentGateway />} />
                <Route path="/banking/reconciliation" element={<PaymentReconciliation />} />

                {/* Employee Management */}
                <Route path="/hr/employee-details" element={<EmployeeDetails />} />
                <Route path="/hr/add" element={<AddEmployee />} />
                <Route path="/hr/departments" element={<DepartmentManagement />} />
                <Route path="/hr/designations" element={<DesignationManagement />} />
                <Route path="/hr/attendance" element={<Attendance />} />
                <Route path="/hr/biometric" element={<BiometricAttendance />} />
                <Route path="/hr/leaves" element={<LeaveManagement />} />
                <Route path="/hr/shifts" element={<ShiftManagement />} />
                <Route path="/hr/payroll" element={<Payroll />} />
                <Route path="/hr/salary-structure" element={<SalaryStructure />} />
                <Route path="/hr/salary-advance" element={<SalaryAdvance />} />
                <Route path="/hr/salary-slip" element={<SalarySlip />} />
                <Route path="/hr/incentives" element={<IncentivesCommission />} />
                <Route path="/hr/performance" element={<EmployeePerformance />} />
                <Route path="/hr/documents" element={<EmployeeDocuments />} />
                <Route path="/hr/exit" element={<ResignationExit />} />

                {/* Technician Info */}
                <Route path="/technician-info" element={<TechnicianInfo />} />

                {/* Transactions */}
                <Route path="/transactions" element={<Navigate to="/transactions/cash" replace />} />
                <Route path="/transactions/upi" element={<Navigate to="/transactions/bank" replace />} />
                <Route path="/transactions/cash" element={<Transactions mode="Cash" />} />
                <Route path="/transactions/bank" element={<Transactions mode="Bank" />} />

                {/* Reports & Analytics */}
                <Route path="/reports/sales" element={<SalesReports />} />
                <Route path="/reports/purchase" element={<PurchaseReports />} />
                <Route path="/reports/profit" element={<ProfitReports />} />
                <Route path="/reports/balance" element={<BalanceReport />} />
                <Route path="/reports/gst" element={<GstReports />} />
                <Route path="/reports/stock" element={<StockReports />} />
                <Route path="/reports/customers" element={<CustomerReports />} />
                <Route path="/reports/suppliers" element={<SupplierReports />} />
                <Route path="/reports/expenses" element={<ExpenseReports />} />
                <Route path="/reports/cash-flow" element={<CashFlowReports />} />
                <Route path="/reports/calendar" element={<CalendarView />} />
                <Route path="/reports/outstanding" element={<OutstandingReports />} />
                <Route path="/reports/employees" element={<EmployeeReports />} />
                <Route path="/reports/branch-performance" element={<Navigate to="/reports/sales" replace />} />
                <Route path="/reports/product-profit" element={<ProductWiseProfit />} />
                <Route path="/reports/periodic" element={<PeriodicReports />} />
                <Route path="/reports/custom-builder" element={<CustomReportBuilder />} />
                <Route path="/reports/export" element={<ExcelPdfExport />} />

                {/* Footer Login Logs */}
                <Route path="/login-logs" element={<LoginLogs />} />

                {/* Branch Management */}
                <Route path="/branches" element={<BranchListView />} />
                {/* Redirect legacy multi-branch routes to single store profile */}
                <Route path="/branches/*" element={<Navigate to="/settings/company-profile" replace />} />

                {/* Other */}
                <Route path="/marketing" element={<Default />} />


                {/* User & Permission Management */}
                <Route path="/users/accounts" element={<UserAccounts />} />
                <Route path="/users/create" element={<CreateUser />} />
                <Route path="/users/activity-tracking" element={<UserActivityTracking />} />

                {/* Approval Management */}
                <Route path="/approvals/invoices" element={<Default />} />
                <Route path="/approvals/purchases" element={<Default />} />
                <Route path="/approvals/discounts" element={<Default />} />
                <Route path="/approvals/stock-adjustments" element={<Default />} />
                <Route path="/approvals/expenses" element={<Default />} />
                <Route path="/approvals/payments" element={<Default />} />
                <Route path="/approvals/credit-limits" element={<Default />} />
                <Route path="/approvals/cancellations" element={<Default />} />

                {/* Settings & Configuration */}
                <Route path="/settings/company-profile" element={<CompanyProfile />} />
                <Route path="/settings/branding" element={<LogoBranding />} />
                <Route path="/settings/gst" element={<GstSettings />} />
                <Route path="/settings/invoices" element={<InvoiceSettings />} />
                <Route path="/settings/invoice-series" element={<InvoiceNumberSeries />} />
                <Route path="/settings/financial-year" element={<FinancialYear />} />
                <Route path="/settings/tax" element={<TaxConfiguration />} />
                <Route path="/settings/payment-methods" element={<PaymentMethods />} />
                <Route path="/settings/currency" element={<CurrencySettings />} />
                <Route path="/settings/barcodes" element={<BarcodeSettings />} />
                <Route path="/settings/printers" element={<PrinterSettings />} />
                <Route path="/settings/thermal-printer" element={<ThermalPrinter />} />
                <Route path="/settings/a4-template" element={<A4InvoiceTemplate />} />
                <Route path="/settings/whatsapp" element={<WhatsappIntegration />} />
                <Route path="/settings/email" element={<EmailConfiguration />} />
                <Route path="/settings/notifications" element={<NotificationSettings />} />
                <Route path="/settings/import-export" element={<DataImportExport />} />
                <Route path="/settings/backup-restore" element={<BackupRestore />} />
                <Route path="/settings/offline-sync" element={<OfflineSyncSettings />} />
                <Route path="/settings/api-integrations" element={<ApiIntegrations />} />

                <Route path="*" element={<Navigate to="/dashboard" replace />} />
              </Routes>
            </main>
          </div>
        </div>
      </BrowserRouter>
    </ErpProvider>
  );
}
