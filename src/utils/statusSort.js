/**
 * Status-priority sorting helpers for product stock and sales/purchase bill displays.
 * Stock order: Out of Stock (0) -> Low Stock (1) -> In Stock (2)
 * Payment order: Unpaid / Overdue (0) -> Partial (1) -> Pending / Due (2) -> Paid / Matched / Approved (3)
 */

export function getStockStatusRank(item) {
  const raw = String(item?.status || item?.alertStatus || item?.warrantyStatus || '')
    .trim()
    .toLowerCase();

  if (raw === 'out of stock') return 0;
  if (raw === 'low stock') return 1;
  if (raw === 'in stock') return 2;

  const qty = Number(item?.qty ?? 0);
  if (qty <= 0) return 0;

  if (item?.lowStockThreshold != null && qty <= Number(item.lowStockThreshold)) {
    return 1;
  }

  return 2;
}

export function sortByStockStatus(list = []) {
  return [...list].sort((a, b) => getStockStatusRank(a) - getStockStatusRank(b));
}

export function getPaymentStatusRank(item) {
  const raw = String(item?.status || item?.paymentStatus || '')
    .trim()
    .toLowerCase();

  if (raw === 'unpaid' || raw === 'overdue') return 0;
  if (raw === 'partial') return 1;
  if (raw === 'due' || raw === 'due soon' || raw === 'pending') return 2;
  if (raw === 'paid' || raw === 'matched' || raw === 'approved') return 3;

  if (item?.totalAmount != null && item?.paidAmount != null) {
    const total = Number(item.totalAmount) || 0;
    const paid = Number(item.paidAmount) || 0;
    if (paid <= 0 && total > 0) return 0;
    if (paid > 0 && paid < total) return 1;
    if (paid >= total) return 3;
  }

  return 4;
}

export function sortByPaymentStatus(list = []) {
  return [...list].sort((a, b) => getPaymentStatusRank(a) - getPaymentStatusRank(b));
}
