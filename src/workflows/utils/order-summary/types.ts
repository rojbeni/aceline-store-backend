export type OrderSummaryItem = {
  title: string
  variantTitle?: string
  thumbnail?: string
  quantity: number
  total: number
}

export type OrderSummaryAddress = {
  fullName: string
  lines: string[]
  city?: string
  phone?: string
}

// Order data shared by the customer email and the Telegram notification, with amounts as numbers
export type OrderSummary = {
  orderNumber: string
  placedAt: Date
  email?: string
  firstName?: string
  currencyCode: string
  items: OrderSummaryItem[]
  subtotal: number
  shippingTotal: number
  discountTotal: number
  total: number
  shippingMethod?: string
  shippingAddress?: OrderSummaryAddress
}
