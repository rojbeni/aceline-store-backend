import { BigNumberValue } from "@medusajs/framework/types"
import { MathBN } from "@medusajs/framework/utils"
import { OrderSummary, OrderSummaryAddress, OrderSummaryItem } from "./types"

type Amount = BigNumberValue | null | undefined

type QueriedAddress = {
  first_name?: string | null
  last_name?: string | null
  address_1?: string | null
  address_2?: string | null
  postal_code?: string | null
  city?: string | null
  phone?: string | null
}

type QueriedItem = {
  product_title?: string | null
  title?: string | null
  variant_title?: string | null
  thumbnail?: string | null
  quantity: Amount
  total: Amount
}

// Shape returned by a query on ORDER_SUMMARY_FIELDS
export type QueriedOrder = {
  id: string
  display_id?: number | string | null
  email?: string | null
  created_at: string | Date
  currency_code: string
  item_subtotal: Amount
  shipping_total: Amount
  discount_total: Amount
  total: Amount
  shipping_address?: QueriedAddress | null
  shipping_methods?: ({ name?: string | null } | null)[] | null
  items?: (QueriedItem | null)[] | null
}

// Medusa names the only variant of a product without options like this, which means nothing to a customer
const DEFAULT_VARIANT_TITLE = "Default variant"

// Query types mark computed totals as nullable; a missing total is shown as 0
const toNumber = (value: Amount): number => (value == null ? 0 : MathBN.convert(value).toNumber())

const joinNonEmpty = (parts: (string | null | undefined)[], separator: string): string =>
  parts.filter(Boolean).join(separator)

function mapAddress(address: QueriedAddress | null | undefined): OrderSummaryAddress | undefined {
  if (!address) {
    return undefined
  }
  const cityLine = joinNonEmpty([address.postal_code, address.city], " ")
  return {
    fullName: joinNonEmpty([address.first_name, address.last_name], " "),
    lines: [address.address_1, address.address_2, cityLine].filter((line): line is string => !!line),
    city: address.city ?? undefined,
    phone: address.phone ?? undefined,
  }
}

function mapItem(item: QueriedItem): OrderSummaryItem {
  const hasMeaningfulVariant = !!item.variant_title && item.variant_title !== DEFAULT_VARIANT_TITLE
  return {
    title: item.product_title ?? item.title ?? "Article",
    variantTitle: hasMeaningfulVariant ? (item.variant_title ?? undefined) : undefined,
    thumbnail: item.thumbnail ?? undefined,
    quantity: toNumber(item.quantity),
    total: toNumber(item.total),
  }
}

export function mapOrderToSummary(order: QueriedOrder): OrderSummary {
  return {
    orderNumber: String(order.display_id ?? order.id),
    placedAt: new Date(order.created_at),
    email: order.email ?? undefined,
    firstName: order.shipping_address?.first_name ?? undefined,
    currencyCode: order.currency_code,
    items: (order.items ?? []).filter((item): item is QueriedItem => !!item).map(mapItem),
    subtotal: toNumber(order.item_subtotal),
    shippingTotal: toNumber(order.shipping_total),
    discountTotal: toNumber(order.discount_total),
    total: toNumber(order.total),
    shippingMethod: order.shipping_methods?.find((method) => method?.name)?.name ?? undefined,
    shippingAddress: mapAddress(order.shipping_address),
  }
}
