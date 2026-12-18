import { createWorkflow, transform, when, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { sendNotificationsStep, useQueryGraphStep } from "@medusajs/medusa/core-flows"
import { buildOrderConfirmationEmail } from "./email/build-email"
import { getOrderUrlStep } from "./steps/get-order-url"
import { ORDER_SUMMARY_FIELDS } from "../utils/order-summary/fields"
import { mapOrderToSummary } from "../utils/order-summary/map-order"

type SendOrderConfirmationInput = {
  orderId: string
}

export const sendOrderConfirmationWorkflow = createWorkflow(
  "send-order-confirmation",
  ({ orderId }: SendOrderConfirmationInput) => {
    const { data: orders } = useQueryGraphStep({
      entity: "order",
      fields: ORDER_SUMMARY_FIELDS,
      filters: { id: orderId },
      options: { throwIfKeyNotFound: true },
    })
    const orderUrl = getOrderUrlStep(orderId)

    const notification = transform({ orders, orderUrl }, ({ orders: [order], orderUrl }) => ({
      to: order.email ?? "",
      channel: "email",
      resource_id: order.id,
      resource_type: "order",
      content: buildOrderConfirmationEmail({ ...mapOrderToSummary(order), orderUrl }),
    }))

    // Orders created without an email (e.g. some draft orders) get no confirmation
    when({ notification }, ({ notification }) => !!notification.to).then(() => {
      sendNotificationsStep([notification])
    })

    return new WorkflowResponse(notification)
  }
)
