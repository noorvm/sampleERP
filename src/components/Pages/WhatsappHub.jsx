import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Check,
  CheckCheck,
  FileText,
  Lock,
  LogOut,
  MessageCircle,
  MoreVertical,
  Paperclip,
  Plus,
  QrCode,
  Receipt,
  RefreshCw,
  Search,
  Send,
  Settings,
  ShoppingCart,
  Smile,
  X,
} from 'lucide-react';
import { formatINR, useErp } from '../../context/ErpContext';
import './WhatsappHub.css';

const WA_HISTORY_KEY = 'skyebyte_erp_whatsapp_chats';
const WA_CUSTOM_CONTACTS_KEY = 'skyebyte_erp_whatsapp_contacts';
const WA_BRIDGE_URL_KEY = 'skyebyte_erp_whatsapp_bridge_url';
const DEFAULT_BRIDGE_URL = 'http://localhost:3001';

const AVATAR_COLORS = [
  '#00a884',
  '#1d4ed8',
  '#4338ca',
  '#0f766e',
  '#b45309',
  '#be185d',
];

function getInitials(name) {
  return String(name || 'WA')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');
}

function getAvatarColor(seed = '') {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function normalizePhoneDigits(phone = '') {
  const digits = String(phone || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

function formatTimeNow() {
  return new Date().toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function buildInvoiceMessage(bill, companySettings) {
  const total = Number(bill.totalAmount || 0);
  const paid =
    bill.paidAmount !== undefined && bill.paidAmount !== null
      ? Number(bill.paidAmount)
      : String(bill.status).toLowerCase() === 'paid'
      ? total
      : 0;
  const due = Math.max(0, total - paid);

  const lines = [
    `*${companySettings.companyName || 'SKYOBYTE RETAIL PVT LTD'}*`,
    `Tax Invoice: *${bill.id}*`,
    `Date: ${bill.date}`,
    `Customer: ${bill.customerName}`,
    '--------------------',
  ];

  if (Array.isArray(bill.items) && bill.items.length > 0) {
    bill.items.forEach((it) => {
      lines.push(
        `• ${it.name} (${it.qty} ${it.unit || 'Pcs'}) - ${formatINR(it.totalAmount)}`
      );
    });
    lines.push('--------------------');
  }

  lines.push(`Subtotal: ${formatINR(bill.subtotal)}`);
  lines.push(`GST: ${formatINR(bill.gstAmount)}`);
  lines.push(`*Total: ${formatINR(total)}*`);
  lines.push(`Paid: ${formatINR(paid)} | Status: *${bill.status}*`);
  if (due > 0.01) {
    lines.push(`Balance Due: *${formatINR(due)}*`);
    if (companySettings.storeUpiId) {
      lines.push(`UPI ID: ${companySettings.storeUpiId}`);
    }
  }
  lines.push('', 'Thank you for your business!');
  return lines.join('\n');
}

function buildQuotationMessage(quote, companySettings) {
  const lines = [
    `*${companySettings.companyName || 'SKYOBYTE RETAIL PVT LTD'}*`,
    `Quotation / Order Estimate: *${quote.id}*`,
    `Date: ${quote.date} | Valid Until: ${quote.validUntil}`,
    `Customer: ${quote.customerName}`,
    '--------------------',
  ];

  if (Array.isArray(quote.items) && quote.items.length > 0) {
    quote.items.forEach((it) => {
      const gross = Number(it.qty || 0) * Number(it.rate || 0);
      const taxable = gross * (1 - Number(it.discountPct || 0) / 100);
      const lineTotal = taxable * (1 + Number(it.gstPct || 0) / 100);
      lines.push(`• ${it.name} (${it.qty} ${it.unit || 'Pcs'}) - ${formatINR(lineTotal)}`);
    });
    lines.push('--------------------');
  }

  lines.push(`Subtotal: ${formatINR(quote.subtotal)}`);
  lines.push(`GST: ${formatINR(quote.gstAmount)}`);
  lines.push(`*Estimated Total: ${formatINR(quote.totalAmount)}*`);
  if (quote.notes) lines.push(`Note: ${quote.notes}`);
  lines.push('', 'Please confirm to proceed with billing.');
  return lines.join('\n');
}

function buildPurchaseMessage(pur, companySettings) {
  return [
    `*${companySettings.companyName || 'SKYOBYTE RETAIL PVT LTD'}*`,
    `Purchase Order: *${pur.poNumber || pur.id}*`,
    `Date: ${pur.date}`,
    `Supplier: ${pur.vendorName}`,
    '--------------------',
    `• ${pur.productName} (${pur.qty} ${pur.unit || 'Pcs'}) @ ${formatINR(pur.rate)}`,
    '--------------------',
    `Taxable: ${formatINR(pur.taxableAmount)} | GST (${pur.gstPct}%): ${formatINR(pur.taxAmount)}`,
    `*Order Total: ${formatINR(pur.totalAmount)}*`,
    `Status: ${pur.status}`,
    '',
    'Kindly confirm stock availability and dispatch schedule.',
  ].join('\n');
}

function createAttachmentMeta(kind, record) {
  if (kind === 'invoice') {
    return {
      kind: 'Sales Bill',
      refId: record.id,
      party: record.customerName,
      date: record.date,
      amount: Number(record.totalAmount || 0),
      status: record.status,
      mode: record.paymentMethod || '',
    };
  }
  if (kind === 'quotation') {
    return {
      kind: 'Quotation / Order',
      refId: record.id,
      party: record.customerName,
      date: record.date,
      amount: Number(record.totalAmount || 0),
      status: record.status,
      mode: record.validUntil ? `Valid till ${record.validUntil}` : '',
    };
  }
  return {
    kind: 'Purchase Order',
    refId: record.poNumber || record.id,
    party: record.vendorName,
    date: record.date,
    amount: Number(record.totalAmount || 0),
    status: record.status,
    mode: `${record.qty} ${record.unit || 'Pcs'}`,
  };
}

export default function WhatsappHub() {
  const location = useLocation();
  const { customers, suppliers, salesBills, quotations, purchases, companySettings } =
    useErp();

  // Real local WhatsApp Web bridge URL (defaults to http://localhost:3001)
  const [bridgeUrl, setBridgeUrl] = useState(() => {
    try {
      return localStorage.getItem(WA_BRIDGE_URL_KEY) || DEFAULT_BRIDGE_URL;
    } catch {
      return DEFAULT_BRIDGE_URL;
    }
  });
  const cleanBridgeUrl = bridgeUrl.trim().replace(/\/$/, '') || DEFAULT_BRIDGE_URL;

  const [bridgeOnline, setBridgeOnline] = useState(false);
  const [bridgeState, setBridgeState] = useState({
    connected: false,
    status: 'checking', // checking | offline | connecting | qr | connected | logged_out | error
    qr: '',
    phone: '',
    name: '',
    linkedAt: '',
    error: '',
  });
  const [previewMode, setPreviewMode] = useState(false);
  const [showBridgeSettings, setShowBridgeSettings] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isRefreshingQr, setIsRefreshingQr] = useState(false);

  const [customContacts, setCustomContacts] = useState(() =>
    loadJson(WA_CUSTOM_CONTACTS_KEY, [])
  );
  const [serverChats, setServerChats] = useState({});
  const [localChats, setLocalChats] = useState(() => loadJson(WA_HISTORY_KEY, {}));

  const [search, setSearch] = useState('');
  const [tabFilter, setTabFilter] = useState('ALL');
  const [activeContactId, setActiveContactId] = useState('');
  const [draftMessage, setDraftMessage] = useState('');
  const [attachedDoc, setAttachedDoc] = useState(null);

  const [showAttachModal, setShowAttachModal] = useState(false);
  const [attachTab, setAttachTab] = useState('invoices');
  const [attachSearch, setAttachSearch] = useState('');

  const [showNewModal, setShowNewModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');

  const [toast, setToast] = useState({ msg: '', type: 'info' });
  const messagesEndRef = useRef(null);
  const handledShareRef = useRef('');

  const showToast = useCallback((msg, type = 'info') => {
    setToast({ msg, type });
    setTimeout(() => setToast({ msg: '', type: 'info' }), 3200);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(WA_HISTORY_KEY, JSON.stringify(localChats));
    } catch {
      // Ignore quota errors
    }
  }, [localChats]);

  useEffect(() => {
    try {
      localStorage.setItem(WA_CUSTOM_CONTACTS_KEY, JSON.stringify(customContacts));
    } catch {
      // Ignore quota errors
    }
  }, [customContacts]);

  const pollStatus = useCallback(async () => {
    try {
      const res = await fetch(`${cleanBridgeUrl}/status`);
      if (!res.ok) throw new Error('Bridge returned an error');
      const data = await res.json();
      setBridgeOnline(true);
      setBridgeState({
        connected: Boolean(data.connected),
        status: data.status || (data.connected ? 'connected' : 'connecting'),
        qr: data.qr || '',
        phone: data.phone || '',
        name: data.name || '',
        linkedAt: data.linkedAt || '',
        error: data.error || '',
      });
      if (data.connected) setPreviewMode(false);
    } catch {
      setBridgeOnline(false);
      setBridgeState((prev) => ({
        ...prev,
        connected: false,
        status: 'offline',
        qr: '',
      }));
    }
  }, [cleanBridgeUrl]);

  // Poll bridge status for live QR and connection updates
  useEffect(() => {
    pollStatus();
    const timer = setInterval(pollStatus, bridgeState.connected ? 4000 : 2000);
    return () => clearInterval(timer);
  }, [pollStatus, bridgeState.connected]);

  // Sync live WhatsApp messages (including real incoming replies) when connected
  useEffect(() => {
    if (!bridgeOnline || !bridgeState.connected) return undefined;
    let active = true;

    const fetchMessages = async () => {
      try {
        const res = await fetch(`${cleanBridgeUrl}/messages`);
        if (!res.ok) return;
        const data = await res.json();
        if (active && data.chats && typeof data.chats === 'object') {
          setServerChats(data.chats);
        }
      } catch {
        // Ignore transient poll errors
      }
    };

    fetchMessages();
    const timer = setInterval(fetchMessages, 3000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [bridgeOnline, bridgeState.connected, cleanBridgeUrl]);

  // Build contact list from ERP customers, suppliers, custom contacts, and live WhatsApp senders
  const contacts = useMemo(() => {
    const custList = (customers || []).map((c) => ({
      id: `cust:${c.id}`,
      name: c.name,
      phone: c.phone || '',
      digits: normalizePhoneDigits(c.phone || ''),
      type: 'customer',
      label: 'Customer',
    }));
    const supList = (suppliers || []).map((s) => ({
      id: `sup:${s.id}`,
      name: s.name,
      phone: s.phone || '',
      digits: normalizePhoneDigits(s.phone || ''),
      type: 'supplier',
      label: 'Supplier',
    }));
    const extraList = (customContacts || []).map((x) => ({
      ...x,
      digits: normalizePhoneDigits(x.phone || ''),
      type: 'custom',
      label: 'Contact',
    }));

    const knownDigits = new Set(
      [...extraList, ...custList, ...supList]
        .map((c) => c.digits)
        .filter(Boolean)
    );

    const liveUnknown = Object.entries(serverChats || {})
      .filter(([digits]) => digits && !knownDigits.has(digits))
      .map(([digits, msgs]) => {
        const lastIn = [...(msgs || [])].reverse().find((m) => m.fromName);
        return {
          id: `wa:${digits}`,
          name: lastIn?.fromName || `+${digits}`,
          phone: `+${digits}`,
          digits,
          type: 'custom',
          label: 'WhatsApp',
        };
      });

    return [...liveUnknown, ...extraList, ...custList, ...supList];
  }, [customers, suppliers, customContacts, serverChats]);

  useEffect(() => {
    if (!activeContactId && contacts.length > 0 && !location.state?.shareType) {
      setActiveContactId(contacts[0].id);
    }
  }, [activeContactId, contacts, location.state]);

  // Handle incoming share navigation from Sales Invoices / Quotations
  useEffect(() => {
    const st = location.state;
    if (!st || !st.shareType || !st.refId) return;
    const key = `${st.shareType}:${st.refId}`;
    if (handledShareRef.current === key) return;
    handledShareRef.current = key;

    let record = null;
    let message = '';
    if (st.shareType === 'invoice') {
      record = salesBills.find((b) => b.id === st.refId);
      if (record) message = buildInvoiceMessage(record, companySettings);
    } else if (st.shareType === 'quotation') {
      record = quotations.find((q) => q.id === st.refId);
      if (record) message = buildQuotationMessage(record, companySettings);
    } else if (st.shareType === 'purchase') {
      record = purchases.find((p) => p.id === st.refId);
      if (record) message = buildPurchaseMessage(record, companySettings);
    }
    if (!record) return;

    const targetName = (
      st.customerName ||
      record.customerName ||
      record.vendorName ||
      ''
    )
      .trim()
      .toLowerCase();
    const matched = contacts.find(
      (c) => c.name.trim().toLowerCase() === targetName
    );

    if (matched) {
      setActiveContactId(matched.id);
    } else {
      const customId = `custom:${targetName || Date.now()}`;
      setCustomContacts((prev) => {
        if (prev.some((x) => x.id === customId)) return prev;
        return [
          {
            id: customId,
            name:
              st.customerName ||
              record.customerName ||
              record.vendorName ||
              'Walk-in Customer',
            phone: st.phone || record.customerPhone || '',
          },
          ...prev,
        ];
      });
      setActiveContactId(customId);
    }

    setAttachedDoc(createAttachmentMeta(st.shareType, record));
    setDraftMessage(message);
  }, [location.state, salesBills, quotations, purchases, contacts, companySettings]);

  const activeContact = useMemo(
    () => contacts.find((c) => c.id === activeContactId) || null,
    [contacts, activeContactId]
  );

  const getContactMessages = useCallback(
    (contact) => {
      if (!contact) return [];
      if (bridgeOnline && bridgeState.connected && contact.digits) {
        return serverChats[contact.digits] || [];
      }
      return localChats[contact.id] || [];
    },
    [bridgeOnline, bridgeState.connected, serverChats, localChats]
  );

  const activeMessages = getContactMessages(activeContact);
  const isChatOpen = bridgeState.connected || previewMode;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeMessages.length, activeContactId, isChatOpen]);

  const filteredContacts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return contacts.filter((c) => {
      if (tabFilter !== 'ALL' && c.type !== tabFilter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        String(c.phone || '').toLowerCase().includes(q)
      );
    });
  }, [contacts, search, tabFilter]);

  const handleSaveBridgeUrl = (val) => {
    setBridgeUrl(val);
    try {
      if (val.trim()) localStorage.setItem(WA_BRIDGE_URL_KEY, val.trim());
      else localStorage.removeItem(WA_BRIDGE_URL_KEY);
    } catch {
      // Ignore storage error
    }
  };

  const handleReloadQr = async () => {
    setIsRefreshingQr(true);
    try {
      await fetch(`${cleanBridgeUrl}/reconnect`, { method: 'POST' });
      await pollStatus();
      showToast('Generating a fresh QR code...');
    } catch {
      showToast('Unable to refresh QR code right now.', 'error');
    } finally {
      setIsRefreshingQr(false);
    }
  };

  const handleDisconnect = async () => {
    if (bridgeOnline && bridgeState.connected) {
      try {
        await fetch(`${cleanBridgeUrl}/logout`, { method: 'POST' });
        showToast('Logged out — new QR code will appear shortly');
      } catch {
        showToast('Failed to log out from bridge server', 'error');
      }
      setServerChats({});
      await pollStatus();
      return;
    }
    setPreviewMode(false);
    showToast('Returned to QR connect screen');
  };

  const handleSend = async () => {
    if (!activeContact || isSending) return;
    const text = draftMessage.trim();
    if (!text && !attachedDoc) return;

    // REAL WhatsApp Delivery via local Baileys bridge
    if (bridgeOnline && bridgeState.connected) {
      if (!activeContact.digits) {
        showToast('Add a valid phone number for this contact first.', 'error');
        return;
      }
      setIsSending(true);
      try {
        const res = await fetch(`${cleanBridgeUrl}/send`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            phone: activeContact.phone,
            message: text,
            attachment: attachedDoc,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.ok) {
          showToast(data.error || 'Failed to send WhatsApp message.', 'error');
          return;
        }
        setServerChats((prev) => ({
          ...prev,
          [activeContact.digits]: [
            ...(prev[activeContact.digits] || []),
            data.message,
          ],
        }));
        setDraftMessage('');
        setAttachedDoc(null);
        showToast(`Delivered to ${activeContact.name} on WhatsApp`);
      } catch {
        showToast('Could not reach WhatsApp bridge server.', 'error');
      } finally {
        setIsSending(false);
      }
      return;
    }

    // Preview-only local thread message
    const msgId = `wa-${Date.now()}`;
    const newMsg = {
      id: msgId,
      direction: 'out',
      text,
      attachment: attachedDoc,
      time: formatTimeNow(),
      status: 'sent',
    };
    setLocalChats((prev) => ({
      ...prev,
      [activeContact.id]: [...(prev[activeContact.id] || []), newMsg],
    }));
    setDraftMessage('');
    setAttachedDoc(null);
    showToast('Saved locally — WhatsApp is not linked yet.');
  };

  const handleAttachRecord = (kind, record) => {
    let message = '';
    if (kind === 'invoice') message = buildInvoiceMessage(record, companySettings);
    else if (kind === 'quotation') message = buildQuotationMessage(record, companySettings);
    else message = buildPurchaseMessage(record, companySettings);

    setAttachedDoc(createAttachmentMeta(kind, record));
    setDraftMessage(message);
    setShowAttachModal(false);
    setAttachSearch('');
  };

  const handleAddCustomContact = (e) => {
    e.preventDefault();
    const name = newName.trim();
    const phone = newPhone.trim();
    if (!name || !phone) return;
    const id = `custom:${Date.now()}`;
    setCustomContacts((prev) => [{ id, name, phone }, ...prev]);
    setActiveContactId(id);
    setNewName('');
    setNewPhone('');
    setShowNewModal(false);
    showToast(`Added ${name}`);
  };

  const attachItems = useMemo(() => {
    const q = attachSearch.trim().toLowerCase();
    const list =
      attachTab === 'invoices'
        ? salesBills
        : attachTab === 'quotations'
        ? quotations
        : purchases;

    return (list || []).filter((item) => {
      if (!q) return true;
      return (
        String(item.id || '').toLowerCase().includes(q) ||
        String(item.poNumber || '').toLowerCase().includes(q) ||
        String(item.customerName || '').toLowerCase().includes(q) ||
        String(item.vendorName || '').toLowerCase().includes(q)
      );
    });
  }, [attachTab, attachSearch, salesBills, quotations, purchases]);

  return (
    <div className="wa-web-wrap">
      {toast.msg && (
        <div className={`wa-toast ${toast.type === 'error' ? 'is-error' : ''}`}>
          {toast.msg}
        </div>
      )}

      {/* ================= STEP 1: REAL QR CODE CONNECT SCREEN ================= */}
      {!isChatOpen ? (
        <div className="wa-qr-screen">
          <div className="wa-qr-topbar">
            <div className="wa-qr-brand">
              <span className="wa-qr-brand-badge">
                <MessageCircle size={18} />
              </span>
              <span>WhatsApp Web</span>
            </div>
            <span className="wa-qr-mode-pill">
              <span
                className="wa-pill-dot"
                style={{ background: bridgeOnline ? '#4ade80' : '#fbbf24' }}
              />
              <span>
                {bridgeOnline
                  ? bridgeState.status === 'qr'
                    ? 'Ready to Scan'
                    : 'Connecting...'
                  : 'Waiting for Connection'}
              </span>
            </span>
          </div>

          <div className="wa-qr-card-wrap">
            <div className="wa-qr-card">
              <div className="wa-qr-main">
                <div>
                  <h1 className="wa-qr-title">Link WhatsApp to your ERP</h1>
                  <ol className="wa-qr-steps">
                    <li>
                      <span>
                        Open <strong>WhatsApp</strong> on your phone
                      </span>
                    </li>
                    <li>
                      <span>
                        Tap <strong>Menu</strong>{' '}
                        <span className="wa-qr-inline-icon">
                          <MoreVertical size={13} />
                        </span>{' '}
                        on Android, or <strong>Settings</strong>{' '}
                        <span className="wa-qr-inline-icon">
                          <Settings size={13} />
                        </span>{' '}
                        on iPhone
                      </span>
                    </li>
                    <li>
                      <span>
                        Tap <strong>Linked devices</strong> and then{' '}
                        <strong>Link a device</strong>
                      </span>
                    </li>
                    <li>
                      <span>
                        Point your phone to the QR code to link — bills &amp; orders will send <strong>directly here</strong>
                      </span>
                    </li>
                  </ol>
                </div>

                <div className="wa-qr-box-col">
                  <div className="wa-qr-frame">
                    {bridgeOnline && bridgeState.qr ? (
                      <img
                        src={bridgeState.qr}
                        alt="Scan this WhatsApp QR code on your phone"
                        className="wa-qr-svg"
                      />
                    ) : (
                      <div className="wa-qr-state-box">
                        <RefreshCw size={28} className="wa-qr-spin" />
                        <span>
                          {bridgeOnline ? 'Generating QR code...' : 'Loading QR code...'}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="wa-qr-actions">
                    <button
                      type="button"
                      className="wa-qr-refresh-btn"
                      disabled={isRefreshingQr}
                      onClick={handleReloadQr}
                    >
                      <RefreshCw size={13} className={isRefreshingQr ? 'wa-qr-spin' : ''} />
                      <span>Reload QR</span>
                    </button>
                  </div>

                  {bridgeState.error && (
                    <div className="wa-qr-err">{bridgeState.error}</div>
                  )}
                </div>
              </div>

              {showBridgeSettings && (
                <div className="wa-bridge-box">
                  <div>
                    <strong>Connection URL</strong>
                  </div>
                  <div className="wa-bridge-row">
                    <input
                      type="text"
                      className="wa-input"
                      placeholder="http://localhost:3001"
                      value={bridgeUrl}
                      onChange={(e) => handleSaveBridgeUrl(e.target.value)}
                    />
                    <button
                      type="button"
                      className="wa-cancel-btn"
                      onClick={() => {
                        setShowBridgeSettings(false);
                        pollStatus();
                      }}
                    >
                      Save
                    </button>
                  </div>
                </div>
              )}

              <div className="wa-qr-footer">
                <span className="wa-qr-footer-note">
                  <Lock size={13} />
                  <span>Your personal messages are end-to-end encrypted</span>
                </span>
                <button
                  type="button"
                  className="wa-qr-bridge-btn"
                  onClick={() => setShowBridgeSettings((v) => !v)}
                >
                  <Settings size={13} />
                  <span>Settings</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* ================= STEP 2: FULL 3-PANE WHATSAPP WEB INTERFACE ================= */
        <div className="wa-app">
          {/* Far-left slim icon rail */}
          <nav className="wa-rail" aria-label="WhatsApp navigation">
            <div className="wa-rail-group">
              <button
                type="button"
                className="wa-rail-btn is-active"
                title="Chats"
              >
                <MessageCircle size={20} />
                <span
                  className="wa-rail-dot"
                  style={{
                    background: bridgeState.connected ? '#25d366' : '#f59e0b',
                  }}
                />
              </button>
              <button
                type="button"
                className="wa-rail-btn"
                title="Attach & Send Bill / Order"
                onClick={() => setShowAttachModal(true)}
              >
                <Receipt size={19} />
              </button>
              <button
                type="button"
                className="wa-rail-btn"
                title="New Chat Number"
                onClick={() => setShowNewModal(true)}
              >
                <Plus size={20} />
              </button>
            </div>

            <div className="wa-rail-group">
              <button
                type="button"
                className="wa-rail-btn"
                title="Show QR Screen"
                onClick={handleDisconnect}
              >
                <QrCode size={18} />
              </button>
              <button
                type="button"
                className="wa-rail-btn is-danger"
                title="Log out WhatsApp"
                onClick={handleDisconnect}
              >
                <LogOut size={18} />
              </button>
            </div>
          </nav>

          {/* Chats List Sidebar */}
          <aside className="wa-sidebar">
            <div className="wa-side-head">
              <div>
                <h2 className="wa-side-title">Chats</h2>
                <div className="wa-side-sub">
                  {bridgeState.connected
                    ? `Live: ${bridgeState.phone || bridgeState.name || 'Linked'}`
                    : 'Disconnected'}
                </div>
              </div>
              <div className="wa-side-actions">
                <button
                  type="button"
                  className="wa-icon-btn"
                  title="New chat"
                  onClick={() => setShowNewModal(true)}
                >
                  <Plus size={19} />
                </button>
                <button
                  type="button"
                  className="wa-icon-btn"
                  title="Disconnect WhatsApp"
                  onClick={handleDisconnect}
                >
                  <LogOut size={17} />
                </button>
              </div>
            </div>

            <div className="wa-search-box">
              <div className="wa-search-inner">
                <Search size={14} className="wa-search-icon" />
                <input
                  type="text"
                  className="wa-search-input"
                  placeholder="Search or start new chat"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="wa-filter-tabs">
              {[
                { key: 'ALL', label: 'All' },
                { key: 'customer', label: 'Customers' },
                { key: 'supplier', label: 'Suppliers' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  className={`wa-filter-pill ${tabFilter === tab.key ? 'is-active' : ''}`}
                  onClick={() => setTabFilter(tab.key)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="wa-contact-list">
              {filteredContacts.map((c) => {
                const history = getContactMessages(c);
                const last = history[history.length - 1];
                const isActive = c.id === activeContactId;
                return (
                  <button
                    key={c.id}
                    type="button"
                    className={`wa-contact-item ${isActive ? 'is-active' : ''}`}
                    onClick={() => setActiveContactId(c.id)}
                  >
                    <div
                      className="wa-avatar"
                      style={{ backgroundColor: getAvatarColor(c.name) }}
                    >
                      {getInitials(c.name)}
                    </div>
                    <div className="wa-contact-meta">
                      <div className="wa-contact-top">
                        <span className="wa-contact-name">{c.name}</span>
                        <span className="wa-contact-time">
                          {last ? last.time : ''}
                        </span>
                      </div>
                      <div className="wa-contact-bottom">
                        <span className="wa-contact-preview">
                          {last ? (
                            <>
                              {last.direction === 'out' && (
                                <CheckCheck
                                  size={13}
                                  className={`wa-tick ${last.status === 'read' ? '' : 'is-muted'}`}
                                />
                              )}
                              <span>
                                {last.attachment
                                  ? `${last.attachment.refId} • ${formatINR(last.attachment.amount)}`
                                  : last.text}
                              </span>
                            </>
                          ) : (
                            c.phone || 'Tap to chat'
                          )}
                        </span>
                        <span className={`wa-type-tag is-${c.type}`}>
                          {c.label}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Active Chat Pane */}
          <section className="wa-chat-pane">
            <div className="wa-chat-head">
              <div className="wa-chat-peer">
                {activeContact ? (
                  <>
                    <div
                      className="wa-avatar is-sm"
                      style={{ backgroundColor: getAvatarColor(activeContact.name) }}
                    >
                      {getInitials(activeContact.name)}
                    </div>
                    <div className="wa-chat-peer-info">
                      <div className="wa-chat-peer-name">{activeContact.name}</div>
                      <div className="wa-chat-peer-sub">
                        {activeContact.phone || 'No phone number'} •{' '}
                        {bridgeState.connected
                          ? `linked ${bridgeState.linkedAt || ''}`
                          : 'preview mode'}
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="wa-chat-peer-name">Select a chat</div>
                )}
              </div>

              <div className="wa-chat-head-actions">
                <button
                  type="button"
                  className="wa-attach-pill-btn"
                  onClick={() => setShowAttachModal(true)}
                >
                  <Paperclip size={14} />
                  <span>Share Bill / Order</span>
                </button>
                <button
                  type="button"
                  className="wa-icon-btn"
                  title="Disconnect & show QR"
                  onClick={handleDisconnect}
                >
                  <MoreVertical size={18} />
                </button>
              </div>
            </div>

            <div className="wa-messages">
              <div className="wa-e2e-chip">
                <Lock size={11} />
                <span>
                  Messages are end-to-end encrypted. No one outside of this chat can read them.
                </span>
              </div>

              {activeMessages.length === 0 ? (
                <div className="wa-welcome">
                  <div className="wa-welcome-icon">
                    <MessageCircle size={26} />
                  </div>
                  <h3>{activeContact?.name || 'WhatsApp Web'}</h3>
                  <p>
                    Click <strong>Share Bill / Order</strong> to pick any Sales Invoice, Quotation, or Purchase Order and send it directly in this chat.
                  </p>
                </div>
              ) : (
                <>
                  <span className="wa-date-chip">Today</span>
                  {activeMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`wa-bubble-row is-${msg.direction}`}
                    >
                      <div className={`wa-bubble is-${msg.direction}`}>
                        {msg.attachment && (
                          <div className="wa-doc-card">
                            <div className="wa-doc-top">
                              <span className="wa-doc-ref">
                                <FileText size={13} />
                                {msg.attachment.refId}
                              </span>
                              <span className="wa-doc-kind">
                                {msg.attachment.kind}
                              </span>
                            </div>
                            <div className="wa-doc-amount">
                              {formatINR(msg.attachment.amount)}
                            </div>
                            <div className="wa-doc-sub">
                              {msg.attachment.date} • {msg.attachment.status}
                              {msg.attachment.mode ? ` • ${msg.attachment.mode}` : ''}
                            </div>
                          </div>
                        )}
                        {msg.text && <p className="wa-bubble-text">{msg.text}</p>}
                        <div className="wa-bubble-foot">
                          <span>{msg.time}</span>
                          {msg.direction === 'out' &&
                            (msg.status === 'sent' ? (
                              <Check size={13} className="wa-tick is-muted" />
                            ) : (
                              <CheckCheck
                                size={14}
                                className={`wa-tick ${msg.status === 'read' ? '' : 'is-muted'}`}
                              />
                            ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </>
              )}
              <div ref={messagesEndRef} />
            </div>

            {attachedDoc && (
              <div className="wa-attached-bar">
                <div className="wa-attached-left">
                  <FileText size={15} />
                  <span>
                    Ready to send <strong>{attachedDoc.kind}</strong>: {attachedDoc.refId} •{' '}
                    <strong>{formatINR(attachedDoc.amount)}</strong>
                  </span>
                </div>
                <button
                  type="button"
                  className="wa-icon-btn"
                  onClick={() => setAttachedDoc(null)}
                  title="Remove attachment"
                >
                  <X size={15} />
                </button>
              </div>
            )}

            <div className="wa-composer">
              <button
                type="button"
                className="wa-icon-btn"
                title="Attach Bill / Order"
                onClick={() => setShowAttachModal(true)}
              >
                <Plus size={22} />
              </button>
              <button
                type="button"
                className="wa-icon-btn"
                title="Emoji"
                onClick={() => setDraftMessage((prev) => `${prev} 😊`)}
              >
                <Smile size={20} />
              </button>
              <div className="wa-input-pill">
                <textarea
                  className="wa-textarea"
                  rows={1}
                  placeholder="Type a message"
                  value={draftMessage}
                  onChange={(e) => setDraftMessage(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                />
              </div>
              <button
                type="button"
                className="wa-send-round"
                disabled={isSending || !activeContact || (!draftMessage.trim() && !attachedDoc)}
                onClick={handleSend}
                title="Send message"
              >
                <Send size={17} />
              </button>
            </div>
          </section>
        </div>
      )}

      {/* Attach Bill / Quotation / Purchase Order Modal */}
      {showAttachModal && (
        <div className="wa-backdrop" onClick={() => setShowAttachModal(false)}>
          <div className="wa-modal" onClick={(e) => e.stopPropagation()}>
            <div className="wa-modal-head">
              <h3>Attach Bill or Order</h3>
              <button
                type="button"
                className="wa-icon-btn"
                onClick={() => setShowAttachModal(false)}
              >
                <X size={16} />
              </button>
            </div>

            <div className="wa-modal-tabs">
              <button
                type="button"
                className={`wa-modal-tab ${attachTab === 'invoices' ? 'is-active' : ''}`}
                onClick={() => setAttachTab('invoices')}
              >
                <Receipt size={13} style={{ marginRight: 5, verticalAlign: -2 }} />
                Sales Bills ({salesBills.length})
              </button>
              <button
                type="button"
                className={`wa-modal-tab ${attachTab === 'quotations' ? 'is-active' : ''}`}
                onClick={() => setAttachTab('quotations')}
              >
                <FileText size={13} style={{ marginRight: 5, verticalAlign: -2 }} />
                Quotations / Orders ({quotations.length})
              </button>
              <button
                type="button"
                className={`wa-modal-tab ${attachTab === 'purchases' ? 'is-active' : ''}`}
                onClick={() => setAttachTab('purchases')}
              >
                <ShoppingCart size={13} style={{ marginRight: 5, verticalAlign: -2 }} />
                Purchase Orders ({purchases.length})
              </button>
            </div>

            <div className="wa-search-box" style={{ padding: '10px 18px 4px' }}>
              <div className="wa-search-inner">
                <Search size={14} className="wa-search-icon" />
                <input
                  type="text"
                  className="wa-search-input"
                  placeholder="Search ID, customer, supplier..."
                  value={attachSearch}
                  onChange={(e) => setAttachSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="wa-modal-body">
              {attachItems.length === 0 ? (
                <div style={{ textAlign: 'center', color: '#64748b', padding: 24, fontSize: 13 }}>
                  No matching records found.
                </div>
              ) : (
                attachItems.map((item) => {
                  const kind =
                    attachTab === 'invoices'
                      ? 'invoice'
                      : attachTab === 'quotations'
                      ? 'quotation'
                      : 'purchase';
                  const refId = kind === 'purchase' ? item.poNumber || item.id : item.id;
                  const party = kind === 'purchase' ? item.vendorName : item.customerName;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className="wa-pick-item"
                      onClick={() => handleAttachRecord(kind, item)}
                    >
                      <div className="wa-pick-left">
                        <span className="wa-pick-title">
                          {refId} — {party}
                        </span>
                        <span className="wa-pick-sub">
                          {item.date}
                          {kind === 'purchase' && item.productName
                            ? ` • ${item.productName}`
                            : ''}
                        </span>
                      </div>
                      <div className="wa-pick-right">
                        <div className="wa-pick-amount">
                          {formatINR(item.totalAmount)}
                        </div>
                        <div className="wa-pick-status">{item.status}</div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* New Contact Number Modal */}
      {showNewModal && (
        <div className="wa-backdrop" onClick={() => setShowNewModal(false)}>
          <form
            className="wa-modal is-sm"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleAddCustomContact}
          >
            <div className="wa-modal-head">
              <h3>New Chat Contact</h3>
              <button
                type="button"
                className="wa-icon-btn"
                onClick={() => setShowNewModal(false)}
              >
                <X size={16} />
              </button>
            </div>
            <div className="wa-modal-body" style={{ padding: 18 }}>
              <div className="wa-field">
                <label htmlFor="wa-new-name">Name *</label>
                <input
                  id="wa-new-name"
                  type="text"
                  required
                  className="wa-input"
                  placeholder="e.g. Walk-in Customer"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                />
              </div>
              <div className="wa-field">
                <label htmlFor="wa-new-phone">WhatsApp Number *</label>
                <input
                  id="wa-new-phone"
                  type="text"
                  required
                  className="wa-input"
                  placeholder="+91 98470 00000"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                />
              </div>
            </div>
            <div className="wa-modal-foot">
              <button
                type="button"
                className="wa-cancel-btn"
                onClick={() => setShowNewModal(false)}
              >
                Cancel
              </button>
              <button type="submit" className="wa-qr-connect-btn">
                Start Chat
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
