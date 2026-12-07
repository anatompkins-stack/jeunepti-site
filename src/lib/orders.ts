export const STATUS_LABEL: Record<string, string> = {
  awaiting_payment: "Waiting for payment",
  paid: "Paid — being packed",
  shipped: "Shipped",
  ready_for_pickup: "Ready for pickup",
  completed: "Completed",
  cancelled: "Cancelled",
};
export const SHIP_LABEL: Record<string, string> = {
  standard: "Standard shipping",
  priority: "Priority Mail",
  overnight: "Overnight",
  pickup: "Local pickup",
};
export const orderNo = (id: number | string) => `JP-${id}`;
export function trackingUrl(t: string) {
  return `https://tools.usps.com/go/TrackConfirmAction?tLabels=${encodeURIComponent(t)}`;
}
export type Order = {
  id: number; member_id: string; status: string; shipping_method: string;
  ship_name: string | null; ship_phone: string | null; ship_address1: string | null; ship_address2: string | null;
  ship_city: string | null; ship_state: string | null; ship_zip: string | null; notes: string | null;
  subtotal: number; discount: number; discount_label: string | null; shipping: number; total: number;
  tracking: string | null; admin_notes: string | null; created_at: string;
};
export type OrderItem = { id: number; order_id: number; name: string; size: string | null; unit_price: number; qty: number; line_total: number };
