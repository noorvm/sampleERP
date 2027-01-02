import React, { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Search,
  MapPin,
  UserCheck,
  Calendar,
  CheckCircle2,
  IndianRupee,
  X,
  Clock,
  Truck,
  Inbox,
  Check,
  RotateCcw,
} from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import './Delivery.css';

function getBillPaymentInfo(bill) {
  const billAmount = Number(bill?.totalAmount || 0);
  const rawStatus = String(bill?.status || '').toLowerCase();
  const paidAmount =
    bill?.paidAmount !== undefined && bill?.paidAmount !== null
      ? Number(bill.paidAmount)
      : rawStatus === 'paid'
      ? billAmount
      : 0;
  const balanceDue = Math.max(0, Number((billAmount - paidAmount).toFixed(2)));
  const isPaid = rawStatus === 'paid' || (billAmount > 0 && balanceDue <= 0.01);
  const rawMode = String(bill?.paymentMethod || '').trim();
  const isCod =
    rawMode.toLowerCase().includes('cod') ||
    rawMode.toLowerCase().includes('cash on delivery');
  const paymentMode = isPaid
    ? rawMode || 'Cash'
    : isCod || rawMode === 'Credit'
    ? 'Cash on Delivery (COD)'
    : rawMode || 'Cash on Delivery (COD)';
  const paymentStatus = isPaid ? 'Received' : 'Pending';
  const paymentLabel = isPaid
    ? `Bill Paid (${paymentMode})`
    : paidAmount > 0.01
    ? `Partial Paid — Balance COD`
    : 'Cash on Delivery (Pending)';

  return {
    billAmount,
    paidAmount,
    balanceDue,
    isPaid,
    paymentMode,
    paymentStatus,
    paymentLabel,
  };
}

function formatMoney(value) {
  const num = Number(value) || 0;
  return `₹ ${num.toLocaleString('en-IN', {
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

function getTodayISO() {
  return new Date().toISOString().slice(0, 10);
}

export default function Delivery() {
  const {
    deliveries,
    addDelivery,
    approveDeliveryRequest,
    assignDeliveryPerson,
    markDeliverySuccess,
    markDeliveryPaymentReceived,
    employees,
    salesBills,
    customers,
    selectedBranch,
    filterByBranch,
    getBranchName,
  } = useErp();

  const scopedBills = useMemo(
    () => filterByBranch(salesBills),
    [salesBills, filterByBranch]
  );
  // Only bills generated with the Delivery option selected belong in the Delivery section
  const deliveryBills = useMemo(
    () => scopedBills.filter((b) => Boolean(b.deliveryRequired)),
    [scopedBills]
  );
  const deliveryBillIds = useMemo(
    () => new Set(salesBills.filter((b) => Boolean(b.deliveryRequired)).map((b) => b.id)),
    [salesBills]
  );
  const nonDeliveryBillIds = useMemo(
    () => new Set(salesBills.filter((b) => !b.deliveryRequired).map((b) => b.id)),
    [salesBills]
  );
  const allScopedDeliveries = useMemo(
    () =>
      filterByBranch(deliveries).filter((d) => {
        if (deliveryBillIds.has(d.billId)) return true;
        if (nonDeliveryBillIds.has(d.billId)) return false;
        return Boolean(d.deliverySelected);
      }),
    [deliveries, filterByBranch, deliveryBillIds, nonDeliveryBillIds]
  );
  // Pending inbox deliveries awaiting staff assignment & approval
  const pendingInboxDeliveries = useMemo(
    () => allScopedDeliveries.filter((d) => d.approvalStatus === 'Pending'),
    [allScopedDeliveries]
  );
  // Approved deliveries shown on the main Delivery board
  const scopedDeliveries = useMemo(
    () => allScopedDeliveries.filter((d) => d.approvalStatus !== 'Pending'),
    [allScopedDeliveries]
  );
  const scopedEmployees = useMemo(
    () => filterByBranch(employees),
    [employees, filterByBranch]
  );

  const [search, setSearch] = useState('');
  const [selectedDate, setSelectedDate] = useState(() => getTodayISO());
  const [showAllDates, setShowAllDates] = useState(false);
  const [statusFilter, setStatusFilter] = useState('ALL'); // ALL | Assigned | Delivered
  const [paymentFilter, setPaymentFilter] = useState('ALL'); // ALL | Pending | Received
  const [toast, setToast] = useState({ msg: '', type: '' });

  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [showInboxModal, setShowInboxModal] = useState(false);
  const [inboxStaffSelections, setInboxStaffSelections] = useState({});
  const [selectedDeliveryId, setSelectedDeliveryId] = useState(null);
  const [receiveMode, setReceiveMode] = useState('Cash');
  const [assignStaffId, setAssignStaffId] = useState('');

  const createEmptyForm = () => ({
    billId: '',
    customerName: '',
    customerPhone: '',
    location: '',
    landmark: '',
    deliveryPersonId: scopedEmployees[0]?.id || '',
    customPersonName: '',
    deliveryPersonPhone: scopedEmployees[0]?.phone || '',
    scheduledDate: getTodayISO(),
    notes: '',
  });

  const [form, setForm] = useState(createEmptyForm);

  const selectedFormBill = useMemo(
    () => deliveryBills.find((b) => b.id === form.billId) || null,
    [deliveryBills, form.billId]
  );

  const selectedFormPayment = useMemo(
    () => (selectedFormBill ? getBillPaymentInfo(selectedFormBill) : null),
    [selectedFormBill]
  );

  const selectedDelivery = useMemo(
    () => scopedDeliveries.find((d) => d.id === selectedDeliveryId) || null,
    [scopedDeliveries, selectedDeliveryId]
  );

  useEffect(() => {
    if (selectedDelivery) {
      const mode = String(selectedDelivery.paymentMode || '');
      const isCod =
        mode.toLowerCase().includes('cod') ||
        mode.toLowerCase().includes('cash on delivery');
      setReceiveMode(isCod ? 'Cash' : mode || 'Cash');
      setAssignStaffId(selectedDelivery.deliveryPersonId || '');
    }
  }, [selectedDelivery]);

  useEffect(() => {
    if (!assignModalOpen && !selectedDeliveryId && !showInboxModal) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setAssignModalOpen(false);
        setShowInboxModal(false);
        setSelectedDeliveryId(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [assignModalOpen, selectedDeliveryId, showInboxModal]);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast({ msg: '', type: '' }), 3500);
  };

  // KPIs
  const kpis = useMemo(() => {
    const total = scopedDeliveries.length;
    const delivered = scopedDeliveries.filter(
      (d) => d.deliveryStatus === 'Delivered'
    ).length;
    const pending = total - delivered;
    const paymentPendingList = scopedDeliveries.filter(
      (d) => d.paymentStatus !== 'Received'
    );
    const pendingAmount = paymentPendingList.reduce(
      (sum, d) => sum + Math.max(0, Number(d.billAmount || 0) - Number(d.paidAmount || 0)),
      0
    );
    return {
      total,
      delivered,
      pending,
      paymentPendingCount: paymentPendingList.length,
      pendingAmount,
    };
  }, [scopedDeliveries]);

  // Filtered & date-sorted list
  const filteredDeliveries = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = scopedDeliveries.filter((d) => {
      const deliveryDate = String(d.scheduledDate || '').slice(0, 10);
      if (!showAllDates && selectedDate && deliveryDate !== selectedDate) return false;
      if (statusFilter !== 'ALL' && d.deliveryStatus !== statusFilter) return false;
      if (paymentFilter !== 'ALL' && d.paymentStatus !== paymentFilter) return false;
      if (!q) return true;
      return (
        String(d.id).toLowerCase().includes(q) ||
        String(d.billId || '').toLowerCase().includes(q) ||
        String(d.customerName || '').toLowerCase().includes(q) ||
        String(d.location || '').toLowerCase().includes(q) ||
        String(d.deliveryPersonName || '').toLowerCase().includes(q) ||
        String(d.customerPhone || '').toLowerCase().includes(q)
      );
    });

    return [...filtered].sort((a, b) => {
      const dateDiff = String(b.scheduledDate || '').localeCompare(
        String(a.scheduledDate || '')
      );
      if (dateDiff !== 0) return dateDiff;
      return String(b.id || '').localeCompare(String(a.id || ''));
    });
  }, [scopedDeliveries, search, selectedDate, showAllDates, statusFilter, paymentFilter]);

  const openAssignModal = () => {
    setForm(createEmptyForm());
    setAssignModalOpen(true);
  };

  const handleSelectBill = (billId) => {
    if (!billId) {
      setForm((prev) => ({ ...prev, billId: '' }));
      return;
    }
    const bill = deliveryBills.find((b) => b.id === billId);
    if (!bill) return;

    const matchedCust = customers.find(
      (c) =>
        (bill.customerId && c.id === bill.customerId) ||
        c.name.toLowerCase() === String(bill.customerName || '').toLowerCase()
    );

    setForm((prev) => ({
      ...prev,
      billId: bill.id,
      customerName: bill.customerName || prev.customerName,
      customerPhone: bill.customerPhone || matchedCust?.phone || prev.customerPhone,
      location:
        bill.deliveryAddress ||
        (matchedCust?.address
          ? `${matchedCust.address}${matchedCust.city ? `, ${matchedCust.city}` : ''}`
          : prev.location),
      landmark: bill.deliveryLandmark || prev.landmark,
      scheduledDate: bill.deliveryDate || prev.scheduledDate,
    }));
  };

  const handleSelectEmployee = (empId) => {
    const emp = scopedEmployees.find((e) => e.id === empId);
    setForm((prev) => ({
      ...prev,
      deliveryPersonId: empId,
      customPersonName: '',
      deliveryPersonPhone: emp?.phone || '',
    }));
  };

  const handleAssignSubmit = (e) => {
    e.preventDefault();
    const resolvedBillId = form.billId;
    const emp = scopedEmployees.find((item) => item.id === form.deliveryPersonId);
    const resolvedPersonName = emp?.name || form.customPersonName.trim();

    if (!resolvedBillId) {
      showToast('Please select a delivery-enabled bill/invoice.', 'error');
      return;
    }
    if (!resolvedPersonName) {
      showToast('Please select or enter a delivery person.', 'error');
      return;
    }
    if (!form.location.trim()) {
      showToast('Please enter the delivery location / address.', 'error');
      return;
    }

    const paymentInfo = selectedFormBill ? getBillPaymentInfo(selectedFormBill) : null;
    const created = addDelivery({
      branchId: selectedBranch,
      billId: resolvedBillId,
      customerName: form.customerName.trim() || 'Walk-in Customer',
      customerPhone: form.customerPhone.trim(),
      location: form.location.trim(),
      landmark: form.landmark.trim(),
      deliveryPersonId: emp?.id || '',
      deliveryPersonName: resolvedPersonName,
      deliveryPersonPhone: form.deliveryPersonPhone.trim() || emp?.phone || '',
      deliveryPersonRole: emp?.designation || emp?.role || 'Delivery Staff',
      deliverySelected: true,
      approvalStatus: 'Approved',
      scheduledDate: form.scheduledDate || getTodayISO(),
      paymentMode: paymentInfo?.paymentMode || 'Cash on Delivery (COD)',
      billAmount: paymentInfo?.billAmount || 0,
      paidAmount: paymentInfo?.paidAmount || 0,
      paymentStatus: paymentInfo?.paymentStatus || 'Pending',
      notes: form.notes.trim(),
    });

    setAssignModalOpen(false);
    if (!showAllDates && created.scheduledDate && created.scheduledDate !== selectedDate) {
      setSelectedDate(created.scheduledDate);
    }
    setSelectedDeliveryId(created.id);
    showToast(
      `Delivery ${created.id} assigned to ${created.deliveryPersonName} for bill ${created.billId}.`,
      'success'
    );
  };

  const handleApproveInboxDelivery = (delivery) => {
    const selectedEmpId = inboxStaffSelections[delivery.id] || '';
    const emp = scopedEmployees.find((item) => item.id === selectedEmpId);
    if (!emp) {
      showToast(
        `Please select a delivery member for ${delivery.billId} before approving.`,
        'error'
      );
      return;
    }

    approveDeliveryRequest(delivery.id, {
      deliveryPersonId: emp.id,
      deliveryPersonName: emp.name,
      deliveryPersonPhone: emp.phone || '',
      deliveryPersonRole: emp.designation || emp.role || 'Delivery Staff',
    });

    setInboxStaffSelections((prev) => {
      const next = { ...prev };
      delete next[delivery.id];
      return next;
    });
    showToast(
      `Approved ${delivery.billId} and assigned delivery member ${emp.name}.`,
      'success'
    );
  };

  const handleAssignStaffToSelected = () => {
    if (!selectedDelivery) return;
    const emp = scopedEmployees.find((e) => e.id === assignStaffId);
    if (!emp) {
      showToast('Select a company staff member to assign.', 'error');
      return;
    }
    assignDeliveryPerson(selectedDelivery.id, {
      deliveryPersonId: emp.id,
      deliveryPersonName: emp.name,
      deliveryPersonPhone: emp.phone || '',
      deliveryPersonRole: emp.designation || emp.role || 'Delivery Staff',
    });
    showToast(`Assigned ${emp.name} to delivery ${selectedDelivery.id}.`, 'success');
  };

  const handleMarkDelivered = (delivery) => {
    if (!delivery || delivery.deliveryStatus === 'Delivered') return;
    markDeliverySuccess(delivery.id);
    showToast(`Delivery ${delivery.id} marked as Delivered successfully!`, 'success');
  };

  const handlePaymentReceived = (delivery) => {
    if (!delivery || delivery.paymentStatus === 'Received') return;
    markDeliveryPaymentReceived(delivery.id, receiveMode);
    showToast(
      `Payment received (${formatMoney(delivery.billAmount)} via ${receiveMode}) for ${delivery.id}.`,
      'success'
    );
  };

  return (
    <div className="dl-page">
      {/* Header */}
      <div className="dl-header">
        <div>
          <div className="dl-title-row">
            <h1 className="dl-title">Delivery</h1>
            <span className="dl-branch-pill">{getBranchName(selectedBranch)}</span>
          </div>
          <p className="dl-subtitle">
            Assign company staff to deliver customer orders, track delivery locations, mark deliveries successful, and collect payments.
          </p>
        </div>

        <div className="dl-header-actions">
          <button
            type="button"
            className="pd-inbox-btn"
            onClick={() => setShowInboxModal(true)}
          >
            <Inbox size={15} />
            <span>Delivery Inbox</span>
            {pendingInboxDeliveries.length > 0 && (
              <span className="pd-inbox-badge">
                {pendingInboxDeliveries.length}
              </span>
            )}
          </button>

          <button type="button" className="dl-primary-btn" onClick={openAssignModal}>
            <Plus size={16} />
            <span>Assign Delivery</span>
          </button>
        </div>
      </div>

      {toast.msg && (
        <div className={`dl-toast${toast.type ? ` is-${toast.type}` : ''}`}>
          {toast.msg}
        </div>
      )}

      {/* KPI Row */}
      <div className="dl-kpis">
        <div className="dl-kpi-card">
          <div className="dl-kpi-label">
            <Truck size={13} />
            <span>Total Deliveries</span>
          </div>
          <div className="dl-kpi-value">{kpis.total}</div>
          <div className="dl-kpi-sub">All assigned orders</div>
        </div>

        <div className="dl-kpi-card">
          <div className="dl-kpi-label">
            <Clock size={13} />
            <span>Pending / Assigned</span>
          </div>
          <div className="dl-kpi-value is-amber">{kpis.pending}</div>
          <div className="dl-kpi-sub">Awaiting delivery completion</div>
        </div>

        <div className="dl-kpi-card">
          <div className="dl-kpi-label">
            <CheckCircle2 size={13} />
            <span>Delivered</span>
          </div>
          <div className="dl-kpi-value is-green">{kpis.delivered}</div>
          <div className="dl-kpi-sub">Completed orders</div>
        </div>

        <div className="dl-kpi-card">
          <div className="dl-kpi-label">
            <IndianRupee size={13} />
            <span>Payment Pending</span>
          </div>
          <div className="dl-kpi-value is-amber">{formatINR(kpis.pendingAmount)}</div>
          <div className="dl-kpi-sub">
            {kpis.paymentPendingCount}{' '}
            {kpis.paymentPendingCount === 1 ? 'delivery' : 'deliveries'} to collect
          </div>
        </div>
      </div>

      {/* Delivery List Card */}
      <div className="dl-card">
        <div className="dl-toolbar">
          <div className="dl-search-wrap">
            <Search size={15} className="dl-search-icon" />
            <input
              type="text"
              className="dl-search-input"
              placeholder="Search delivery ID, bill no, customer, staff, or location..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="dl-filters">
            <input
              type="date"
              className="dl-date-input"
              aria-label="Filter deliveries by date"
              value={selectedDate}
              onChange={(e) => {
                setSelectedDate(e.target.value);
                setShowAllDates(false);
              }}
            />

            <button
              type="button"
              className={`dl-all-dates-btn${showAllDates ? ' is-active' : ''}`}
              onClick={() => {
                if (showAllDates && !selectedDate) {
                  setSelectedDate(getTodayISO());
                }
                setShowAllDates((prev) => !prev);
              }}
            >
              <RotateCcw size={14} />
              <span>Show All Dates</span>
            </button>

            <select
              className="dl-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">All Statuses</option>
              <option value="Assigned">Assigned</option>
              <option value="Delivered">Delivered</option>
            </select>

            <select
              className="dl-select"
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
            >
              <option value="ALL">All Payments</option>
              <option value="Pending">Payment Pending</option>
              <option value="Received">Payment Received</option>
            </select>
          </div>
        </div>

        {filteredDeliveries.length === 0 ? (
          <div className="dl-empty">
            {scopedDeliveries.length > 0 && !showAllDates && selectedDate ? (
              <>
                No deliveries scheduled for <strong>{selectedDate}</strong>.{' '}
                <button
                  type="button"
                  className="dl-empty-link"
                  onClick={() => setShowAllDates(true)}
                >
                  Show all dates ({scopedDeliveries.length})
                </button>
              </>
            ) : scopedDeliveries.length > 0 ? (
              <>No deliveries match the current search or filters.</>
            ) : (
              <>
                No approved deliveries yet.{' '}
                {pendingInboxDeliveries.length > 0 ? (
                  <>
                    You have <strong>{pendingInboxDeliveries.length}</strong> pending delivery{' '}
                    {pendingInboxDeliveries.length === 1 ? 'bill' : 'bills'} in the{' '}
                    <strong>Delivery Inbox</strong> awaiting staff assignment &amp; approval.
                  </>
                ) : (
                  <>
                    Bills billed with the <strong>Delivery</strong> checkbox appear in the{' '}
                    <strong>Delivery Inbox</strong> for staff assignment and approval.
                  </>
                )}
              </>
            )}
          </div>
        ) : (
          <div className="dl-list">
            {filteredDeliveries.map((d) => {
              const isDelivered = d.deliveryStatus === 'Delivered';
              const isPaid = d.paymentStatus === 'Received';
              return (
                <button
                  type="button"
                  key={d.id}
                  className="dl-item-card"
                  onClick={() => setSelectedDeliveryId(d.id)}
                >
                  <div className="dl-item-top">
                    <div>
                      <div className="dl-item-id">{d.id}</div>
                      <div className="dl-item-bill">Bill: {d.billId}</div>
                    </div>
                    <div className="dl-badges">
                      <span
                        className={`dl-badge ${
                          isDelivered ? 'is-delivered' : 'is-assigned'
                        }`}
                      >
                        {isDelivered ? 'Delivered' : 'Assigned'}
                      </span>
                      <span className={`dl-badge ${isPaid ? 'is-paid' : 'is-pending'}`}>
                        {isPaid ? 'Paid' : 'Pay Pending'}
                      </span>
                    </div>
                  </div>

                  <div className="dl-item-party">{d.customerName}</div>

                  <div className="dl-item-row">
                    <MapPin size={14} />
                    <span>{d.location || '—'}</span>
                  </div>

                  <div className="dl-item-row">
                    <UserCheck size={14} />
                    <span>
                      <strong>{d.deliveryPersonName}</strong>
                      {d.deliveryPersonPhone ? ` • ${d.deliveryPersonPhone}` : ''}
                    </span>
                  </div>

                  <div className="dl-item-row">
                    <Calendar size={14} />
                    <span>Scheduled: {d.scheduledDate}</span>
                  </div>

                  <div className="dl-item-foot">
                    <span className="dl-item-amount">{formatMoney(d.billAmount)}</span>
                    <span className="dl-item-mode">{d.paymentMode}</span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* ================= DELIVERY APPROVAL INBOX MODAL ================= */}
      {showInboxModal && (
        <div
          className="pd-backdrop"
          onClick={() => setShowInboxModal(false)}
        >
          <div
            className="si-modal"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="si-header">
              <div className="si-header-left">
                <div className="si-header-icon">
                  <Inbox size={19} />
                </div>
                <div>
                  <div className="si-title-row">
                    <h2 className="si-title">Delivery Approval Inbox</h2>
                    <span className="si-pending-pill">
                      {pendingInboxDeliveries.length} Pending
                    </span>
                  </div>
                  <p className="si-subtitle">
                    Invoice bills with Delivery selected — assign a delivery member and approve to move into Delivery
                  </p>
                </div>
              </div>

              <button
                type="button"
                className="si-close-btn"
                onClick={() => setShowInboxModal(false)}
                aria-label="Close delivery inbox"
              >
                <X size={18} />
              </button>
            </div>

            {/* Pending Delivery Bills List */}
            <div className="si-body">
              {pendingInboxDeliveries.length === 0 ? (
                <div className="si-empty">
                  All delivery requests have been reviewed and assigned.
                </div>
              ) : (
                pendingInboxDeliveries.map((d) => {
                  const isPaid = d.paymentStatus === 'Received';
                  const balanceDue = Math.max(
                    0,
                    Number((Number(d.billAmount || 0) - Number(d.paidAmount || 0)).toFixed(2))
                  );
                  const selectedEmpId = inboxStaffSelections[d.id] || '';
                  return (
                    <div key={d.id} className="si-req-card">
                      <div className="si-req-top">
                        <div className="si-req-meta">
                          <span className="si-req-id">{d.id}</span>
                          <span className="si-submitter">
                            Bill: <strong>{d.billId}</strong> • {d.createdAt || d.scheduledDate}
                          </span>
                        </div>

                        <div className="si-req-actions">
                          <span
                            className={`dl-badge ${isPaid ? 'is-paid' : 'is-pending'}`}
                          >
                            {isPaid
                              ? `Bill Paid (${d.paymentMode})`
                              : Number(d.paidAmount || 0) > 0.01
                              ? `Partial • Balance COD`
                              : 'Cash on Delivery (Pending)'}
                          </span>
                        </div>
                      </div>

                      <div className="si-prod-row">
                        <div>
                          <div className="si-prod-name">{d.customerName}</div>
                          {d.customerPhone && (
                            <div className="si-prod-brand">
                              Phone: <strong>{d.customerPhone}</strong>
                            </div>
                          )}
                        </div>

                        <div className="si-prod-badges">
                          <span className="si-cat-badge">{d.paymentMode}</span>
                          <span className="si-adding-badge">
                            {formatMoney(d.billAmount)}
                          </span>
                        </div>
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: '6px',
                          fontSize: '12.5px',
                          color: '#334155',
                          background: '#f8fafc',
                          border: '1px solid #e2e8f0',
                          borderRadius: '8px',
                          padding: '9px 11px',
                          marginTop: '10px',
                        }}
                      >
                        <MapPin size={14} style={{ flexShrink: 0, marginTop: '2px', color: '#2563eb' }} />
                        <div>
                          <div>{d.location || '—'}</div>
                          {balanceDue > 0 && (
                            <div style={{ fontSize: '11.5px', color: '#b45309', fontWeight: 600, marginTop: '2px' }}>
                              Balance to Collect on Delivery: {formatMoney(balanceDue)}
                            </div>
                          )}
                        </div>
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '10px',
                          marginTop: '12px',
                          flexWrap: 'wrap',
                        }}
                      >
                        <select
                          className="dl-select"
                          style={{ flex: 1, minWidth: '220px', height: '36px' }}
                          value={selectedEmpId}
                          onChange={(e) =>
                            setInboxStaffSelections((prev) => ({
                              ...prev,
                              [d.id]: e.target.value,
                            }))
                          }
                          aria-label={`Select delivery member for ${d.billId}`}
                        >
                          <option value="">-- Assign delivery member --</option>
                          {scopedEmployees.map((emp) => (
                            <option key={emp.id} value={emp.id}>
                              {emp.name} ({emp.designation || emp.role})
                            </option>
                          ))}
                        </select>

                        <button
                          type="button"
                          className="si-accept-btn"
                          onClick={() => handleApproveInboxDelivery(d)}
                        >
                          <Check size={14} />
                          <span>Approve &amp; Assign</span>
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* Assign Delivery Modal */}
      {assignModalOpen && (
        <div
          className="dl-backdrop"
          onClick={() => setAssignModalOpen(false)}
        >
          <div className="dl-modal" onClick={(e) => e.stopPropagation()}>
            <div className="dl-modal-head">
              <div>
                <h2 className="dl-modal-title">Assign Delivery</h2>
                <p className="dl-modal-sub">
                  Assign a company staff member, link the bill, and enter delivery location &amp; payment details.
                </p>
              </div>
              <button
                type="button"
                className="dl-close-btn"
                onClick={() => setAssignModalOpen(false)}
                aria-label="Close modal"
              >
                <X size={16} />
              </button>
            </div>

            <form className="dl-modal-form" onSubmit={handleAssignSubmit}>
              <div className="dl-modal-body">
                {/* Bill selection (only Delivery-option bills) */}
                <div className="dl-field">
                  <label className="dl-label">Select Delivery Bill / Invoice *</label>
                  <select
                    className="dl-select"
                    style={{ height: '38px' }}
                    value={form.billId}
                    onChange={(e) => handleSelectBill(e.target.value)}
                    required
                  >
                    <option value="">
                      {deliveryBills.length === 0
                        ? '-- No delivery-selected bills available --'
                        : '-- Choose a delivery-selected invoice --'}
                    </option>
                    {deliveryBills.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.id} • {b.customerName} ({formatMoney(b.totalAmount)})
                      </option>
                    ))}
                  </select>
                  <span style={{ fontSize: '11.5px', color: '#64748b' }}>
                    Only bills generated with the <strong>Delivery Needed</strong> option selected in New Bill appear here.
                  </span>
                </div>

                {/* Delivery Person */}
                <div className="dl-form-grid">
                  <div className="dl-field">
                    <label className="dl-label">Assign Delivery Person *</label>
                    <select
                      className="dl-select"
                      style={{ height: '38px' }}
                      value={form.deliveryPersonId}
                      onChange={(e) => handleSelectEmployee(e.target.value)}
                    >
                      <option value="">-- Select company staff --</option>
                      {scopedEmployees.map((emp) => (
                        <option key={emp.id} value={emp.id}>
                          {emp.name} ({emp.designation || emp.role})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="dl-field">
                    <label className="dl-label">Staff Phone</label>
                    <input
                      type="text"
                      className="dl-input"
                      placeholder="+91 ..."
                      value={form.deliveryPersonPhone}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, deliveryPersonPhone: e.target.value }))
                      }
                    />
                  </div>
                </div>

                {/* Customer */}
                <div className="dl-form-grid">
                  <div className="dl-field">
                    <label className="dl-label">Customer Name</label>
                    <input
                      type="text"
                      className="dl-input"
                      placeholder="Customer / Party name"
                      value={form.customerName}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, customerName: e.target.value }))
                      }
                    />
                  </div>

                  <div className="dl-field">
                    <label className="dl-label">Customer Phone</label>
                    <input
                      type="text"
                      className="dl-input"
                      placeholder="+91 ..."
                      value={form.customerPhone}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, customerPhone: e.target.value }))
                      }
                    />
                  </div>
                </div>

                {/* Delivery Location */}
                <div className="dl-field">
                  <label className="dl-label">Delivery Location / Full Address *</label>
                  <textarea
                    className="dl-textarea"
                    placeholder="Building, street, area, city, pincode..."
                    value={form.location}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, location: e.target.value }))
                    }
                  />
                </div>

                <div className="dl-form-grid">
                  <div className="dl-field">
                    <label className="dl-label">Landmark (Optional)</label>
                    <input
                      type="text"
                      className="dl-input"
                      placeholder="Near junction, opposite bank..."
                      value={form.landmark}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, landmark: e.target.value }))
                      }
                    />
                  </div>

                  <div className="dl-field">
                    <label className="dl-label">Scheduled Delivery Date</label>
                    <input
                      type="date"
                      className="dl-input"
                      value={form.scheduledDate}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, scheduledDate: e.target.value }))
                      }
                    />
                  </div>
                </div>

                {/* Fetched Payment Details from Selected Bill */}
                {selectedFormPayment && (
                  <div className="dl-detail-box">
                    <div className="dl-detail-heading">
                      Payment Details (Fetched from Bill)
                    </div>
                    <div className="dl-detail-line">
                      <span>Bill Amount</span>
                      <strong>{formatMoney(selectedFormPayment.billAmount)}</strong>
                    </div>
                    <div className="dl-detail-line">
                      <span>Paid Amount</span>
                      <strong>{formatMoney(selectedFormPayment.paidAmount)}</strong>
                    </div>
                    {selectedFormPayment.balanceDue > 0 && (
                      <div className="dl-detail-line">
                        <span>Balance to Collect</span>
                        <strong style={{ color: '#b45309' }}>
                          {formatMoney(selectedFormPayment.balanceDue)}
                        </strong>
                      </div>
                    )}
                    <div className="dl-detail-line">
                      <span>Payment Mode</span>
                      <strong>{selectedFormPayment.paymentMode}</strong>
                    </div>
                    <div className="dl-detail-line">
                      <span>Payment Status</span>
                      <span
                        className={`dl-badge ${
                          selectedFormPayment.isPaid ? 'is-paid' : 'is-pending'
                        }`}
                      >
                        {selectedFormPayment.paymentLabel}
                      </span>
                    </div>
                  </div>
                )}

                {!form.deliveryPersonId && (
                  <div className="dl-field">
                    <label className="dl-label">Custom Delivery Person Name</label>
                    <input
                      type="text"
                      className="dl-input"
                      placeholder="Enter staff name"
                      value={form.customPersonName}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, customPersonName: e.target.value }))
                      }
                    />
                  </div>
                )}

                <div className="dl-field">
                  <label className="dl-label">Delivery Notes (Optional)</label>
                  <textarea
                    className="dl-textarea"
                    placeholder="Fragile item, call before delivery, handover instructions..."
                    value={form.notes}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, notes: e.target.value }))
                    }
                  />
                </div>
              </div>

              <div className="dl-modal-foot">
                <button
                  type="button"
                  className="dl-btn-secondary"
                  onClick={() => setAssignModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="dl-primary-btn">
                  <CheckCircle2 size={15} />
                  <span>Assign Delivery</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Full Delivery Details Drawer */}
      {selectedDelivery && (
        <div
          className="dl-drawer-backdrop"
          onClick={() => setSelectedDeliveryId(null)}
        >
          <aside
            className="dl-drawer"
            role="dialog"
            aria-modal="true"
            aria-label={`Delivery details ${selectedDelivery.id}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="dl-modal-head">
              <div>
                <h2 className="dl-modal-title">{selectedDelivery.id}</h2>
                <div className="dl-badges" style={{ justifyContent: 'flex-start', marginTop: '6px' }}>
                  <span
                    className={`dl-badge ${
                      selectedDelivery.deliveryStatus === 'Delivered'
                        ? 'is-delivered'
                        : 'is-assigned'
                    }`}
                  >
                    {selectedDelivery.deliveryStatus}
                  </span>
                  <span
                    className={`dl-badge ${
                      selectedDelivery.paymentStatus === 'Received'
                        ? 'is-paid'
                        : 'is-pending'
                    }`}
                  >
                    Payment {selectedDelivery.paymentStatus}
                  </span>
                </div>
              </div>
              <button
                type="button"
                className="dl-close-btn"
                onClick={() => setSelectedDeliveryId(null)}
                aria-label="Close delivery details"
              >
                <X size={16} />
              </button>
            </div>

            <div className="dl-modal-body">
              <div className="dl-detail-box">
                <div className="dl-detail-heading">Bill &amp; Payment</div>
                <div className="dl-detail-line">
                  <span>Bill / Invoice No</span>
                  <strong>{selectedDelivery.billId}</strong>
                </div>
                <div className="dl-detail-line">
                  <span>Payment Mode</span>
                  <strong>{selectedDelivery.paymentMode}</strong>
                </div>
                <div className="dl-detail-line">
                  <span>Payment Status</span>
                  <strong>{selectedDelivery.paymentStatus}</strong>
                </div>
                <div className="dl-detail-line" style={{ alignItems: 'center', marginTop: '2px' }}>
                  <span>Bill Amount</span>
                  <span className="dl-detail-amount">
                    {formatMoney(selectedDelivery.billAmount)}
                  </span>
                </div>
                {selectedDelivery.paymentReceivedAt && (
                  <div className="dl-detail-line">
                    <span>Received At</span>
                    <strong>{selectedDelivery.paymentReceivedAt}</strong>
                  </div>
                )}
              </div>

              <div className="dl-detail-box">
                <div className="dl-detail-heading">Customer &amp; Location</div>
                <div className="dl-detail-line">
                  <span>Customer</span>
                  <strong>{selectedDelivery.customerName}</strong>
                </div>
                {selectedDelivery.customerPhone && (
                  <div className="dl-detail-line">
                    <span>Phone</span>
                    <strong>{selectedDelivery.customerPhone}</strong>
                  </div>
                )}
                <div className="dl-detail-line">
                  <span>Delivery Location</span>
                  <strong>{selectedDelivery.location || '—'}</strong>
                </div>
                {selectedDelivery.landmark && (
                  <div className="dl-detail-line">
                    <span>Landmark</span>
                    <strong>{selectedDelivery.landmark}</strong>
                  </div>
                )}
                <div className="dl-detail-line">
                  <span>Scheduled Date</span>
                  <strong>{selectedDelivery.scheduledDate}</strong>
                </div>
              </div>

              <div className="dl-detail-box">
                <div className="dl-detail-heading">Assigned Delivery Person</div>
                <div className="dl-detail-line">
                  <span>Staff Name</span>
                  <strong>{selectedDelivery.deliveryPersonName}</strong>
                </div>
                {selectedDelivery.deliveryPersonRole && (
                  <div className="dl-detail-line">
                    <span>Role</span>
                    <strong>{selectedDelivery.deliveryPersonRole}</strong>
                  </div>
                )}
                {selectedDelivery.deliveryPersonPhone && (
                  <div className="dl-detail-line">
                    <span>Phone</span>
                    <strong>{selectedDelivery.deliveryPersonPhone}</strong>
                  </div>
                )}
                <div className="dl-detail-line">
                  <span>Assigned At</span>
                  <strong>{selectedDelivery.createdAt || '—'}</strong>
                </div>
                {selectedDelivery.deliveredAt && (
                  <div className="dl-detail-line">
                    <span>Delivered At</span>
                    <strong>{selectedDelivery.deliveredAt}</strong>
                  </div>
                )}
                {selectedDelivery.deliveryStatus !== 'Delivered' && (
                  <div style={{ display: 'flex', gap: '8px', marginTop: '8px', alignItems: 'center' }}>
                    <select
                      className="dl-select"
                      style={{ flex: 1, height: '34px' }}
                      value={assignStaffId}
                      onChange={(e) => setAssignStaffId(e.target.value)}
                      aria-label="Assign or change delivery staff"
                    >
                      <option value="">-- Select staff --</option>
                      {scopedEmployees.map((emp) => (
                        <option key={emp.id} value={emp.id}>
                          {emp.name} ({emp.designation || emp.role})
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      className="dl-btn-secondary"
                      style={{ height: '34px', padding: '0 12px', whiteSpace: 'nowrap' }}
                      onClick={handleAssignStaffToSelected}
                    >
                      {selectedDelivery.deliveryPersonName === 'Unassigned'
                        ? 'Assign'
                        : 'Update'}
                    </button>
                  </div>
                )}
              </div>

              {selectedDelivery.notes && (
                <div className="dl-detail-box">
                  <div className="dl-detail-heading">Notes</div>
                  <div style={{ fontSize: '12.5px', color: '#334155', lineHeight: 1.45 }}>
                    {selectedDelivery.notes}
                  </div>
                </div>
              )}
            </div>

            <div className="dl-drawer-actions">
              {selectedDelivery.paymentStatus !== 'Received' && (
                <div className="dl-field">
                  <label className="dl-label" style={{ fontSize: '11.5px' }}>
                    Confirm Payment Received Mode
                  </label>
                  <select
                    className="dl-select"
                    value={receiveMode}
                    onChange={(e) => setReceiveMode(e.target.value)}
                  >
                    <option value="Cash">Cash</option>
                    <option value="UPI">UPI</option>
                    <option value="Card">Card</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                  </select>
                </div>
              )}

              <div className="dl-action-row">
                <button
                  type="button"
                  className="dl-btn-success"
                  disabled={selectedDelivery.deliveryStatus === 'Delivered'}
                  onClick={() => handleMarkDelivered(selectedDelivery)}
                >
                  <CheckCircle2 size={15} />
                  <span>
                    {selectedDelivery.deliveryStatus === 'Delivered'
                      ? 'Delivery Completed'
                      : 'Delivery Success'}
                  </span>
                </button>

                <button
                  type="button"
                  className="dl-btn-payment"
                  disabled={selectedDelivery.paymentStatus === 'Received'}
                  onClick={() => handlePaymentReceived(selectedDelivery)}
                >
                  <IndianRupee size={15} />
                  <span>
                    {selectedDelivery.paymentStatus === 'Received'
                      ? 'Payment Received'
                      : 'Receive Payment'}
                  </span>
                </button>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
