import { OrderSummary } from "../../utils/order-summary/types"

export type OrderConfirmation = OrderSummary & {
  orderUrl: string
}
