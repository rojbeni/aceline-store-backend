import { escapeHtml } from "../../../utils/escape-html"

export type OrderForTelegram = {
  id: string
  display_id?: number | string | null
  email?: string | null
  currency_code: string
  total: number
  shipping_address?: {
    first_name?: string | null
    last_name?: string | null
    city?: string | null
    phone?: string | null
  } | null
  items?: ({ title?: string | null; quantity: number } | null)[] | null
}

const PRICE_LOCALE = "fr-FR"

const formatTotal = (amount: number, currencyCode: string): string =>
  new Intl.NumberFormat(PRICE_LOCALE, { style: "currency", currency: currencyCode.toUpperCase() }).format(amount)

const buildCustomerLines = (order: OrderForTelegram): string[] => {
  const address = order.shipping_address
  const fullName = [address?.first_name, address?.last_name].filter(Boolean).join(" ")
  return [
    fullName && `👤 ${escapeHtml(fullName)}`,
    address?.phone && `📞 ${escapeHtml(address.phone)}`,
    address?.city && `📍 ${escapeHtml(address.city)}`,
    order.email && `✉️ ${escapeHtml(order.email)}`,
  ].filter((line): line is string => !!line)
}

const buildItemLines = (order: OrderForTelegram): string[] =>
  (order.items ?? [])
    .filter((item) => !!item)
    .map((item) => `• ${item.quantity} × ${escapeHtml(item.title ?? "Article")}`)

// Telegram HTML message: customer-provided values are escaped so they can't break the markup
export function buildOrderMessage(order: OrderForTelegram): string {
  const orderNumber = order.display_id ?? order.id
  return [
    `🛒 <b>Nouvelle commande #${orderNumber}</b>`,
    `💰 ${formatTotal(order.total, order.currency_code)}`,
    "",
    ...buildCustomerLines(order),
    "",
    ...buildItemLines(order),
  ].join("\n")
}
