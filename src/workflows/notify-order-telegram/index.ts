import { createWorkflow, transform, when, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { MathBN } from "@medusajs/framework/utils"
import { useQueryGraphStep } from "@medusajs/medusa/core-flows"
import { getTelegramChatIdStep } from "./steps/get-telegram-chat-id"
import { sendTelegramMessageStep } from "./steps/send-telegram-message"
import { buildOrderMessage } from "./utils/build-order-message"

type NotifyOrderTelegramInput = {
  orderId: string
}

export const notifyOrderTelegramWorkflow = createWorkflow(
  "notify-order-telegram",
  ({ orderId }: NotifyOrderTelegramInput) => {
    const chatId = getTelegramChatIdStep()

    const { data: orders } = useQueryGraphStep({
      entity: "order",
      fields: [
        "id",
        "display_id",
        "email",
        "currency_code",
        "total",
        "shipping_address.first_name",
        "shipping_address.last_name",
        "shipping_address.city",
        "shipping_address.phone",
        "items.title",
        "items.quantity",
      ],
      filters: { id: orderId },
      options: { throwIfKeyNotFound: true },
    })

    const html = transform({ orders }, ({ orders: [order] }) =>
      buildOrderMessage({ ...order, total: MathBN.convert(order.total).toNumber() })
    )

    when({ chatId }, ({ chatId }) => !!chatId).then(() => {
      sendTelegramMessageStep({ chatId: chatId as string, html })
    })

    return new WorkflowResponse({ html })
  }
)
