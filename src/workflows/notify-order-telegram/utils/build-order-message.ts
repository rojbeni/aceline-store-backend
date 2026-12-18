import { escapeHtml } from "../../../utils/escape-html"
import { formatMoney } from "../../utils/order-summary/format"
import { OrderSummary, OrderSummaryItem } from "../../utils/order-summary/types"

const buildCustomerLines = (order: OrderSummary): string[] => {
  const address = order.shippingAddress
  return [
    address?.fullName && `👤 ${escapeHtml(address.fullName)}`,
    address?.phone && `📞 ${escapeHtml(address.phone)}`,
    address?.lines.length && `📍 ${escapeHtml(address.lines.join(", "))}`,
    order.email && `✉️ ${escapeHtml(order.email)}`,
  ].filter((line): line is string => !!line)
}

const buildItemLine = (item: OrderSummaryItem, currencyCode: string): string => {
  const variant = item.variantTitle ? ` (${escapeHtml(item.variantTitle)})` : ""
  return `• ${item.quantity} × ${escapeHtml(item.title)}${variant} : ${formatMoney(item.total, currencyCode)}`
}

const buildTotalLines = (order: OrderSummary): string[] => {
  const money = (amount: number) => formatMoney(amount, order.currencyCode)
  const shipping = order.shippingTotal > 0 ? money(order.shippingTotal) : "offerte"
  return [
    `Sous-total : ${money(order.subtotal)}`,
    `🚚 Livraison : ${shipping}${order.shippingMethod ? ` (${escapeHtml(order.shippingMethod)})` : ""}`,
    order.discountTotal > 0 ? `🏷️ Réduction : − ${money(order.discountTotal)}` : "",
    `💰 <b>Total : ${money(order.total)}</b>`,
  ].filter(Boolean)
}

// Telegram HTML message: customer-provided values are escaped so they can't break the markup
export function buildOrderMessage(order: OrderSummary): string {
  return [
    `🛒 <b>Nouvelle commande #${escapeHtml(order.orderNumber)}</b>`,
    "",
    ...order.items.map((item) => buildItemLine(item, order.currencyCode)),
    "",
    ...buildTotalLines(order),
    "",
    ...buildCustomerLines(order),
  ].join("\n")
}
