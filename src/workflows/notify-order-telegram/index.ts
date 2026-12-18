import { createWorkflow, transform, when, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { useQueryGraphStep } from "@medusajs/medusa/core-flows"
import { getTelegramChatIdStep } from "./steps/get-telegram-chat-id"
import { sendTelegramMessageStep } from "./steps/send-telegram-message"
import { buildOrderMessage } from "./utils/build-order-message"
import { ORDER_SUMMARY_FIELDS } from "../utils/order-summary/fields"
import { mapOrderToSummary } from "../utils/order-summary/map-order"

type NotifyOrderTelegramInput = {
  orderId: string
}

export const notifyOrderTelegramWorkflow = createWorkflow(
  "notify-order-telegram",
  ({ orderId }: NotifyOrderTelegramInput) => {
    const chatId = getTelegramChatIdStep()

    const { data: orders } = useQueryGraphStep({
      entity: "order",
      fields: ORDER_SUMMARY_FIELDS,
      filters: { id: orderId },
      options: { throwIfKeyNotFound: true },
    })

    const html = transform({ orders }, ({ orders: [order] }) => buildOrderMessage(mapOrderToSummary(order)))

    when({ chatId }, ({ chatId }) => !!chatId).then(() => {
      sendTelegramMessageStep({ chatId: chatId as string, html })
    })

    return new WorkflowResponse({ html })
  }
)
