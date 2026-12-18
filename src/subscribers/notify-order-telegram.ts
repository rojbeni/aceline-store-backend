import { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { notifyOrderTelegramWorkflow } from "../workflows/notify-order-telegram"

export default async function notifyOrderTelegramHandler({ event: { data }, container }: SubscriberArgs<{ id: string }>) {
  await notifyOrderTelegramWorkflow(container).run({ input: { orderId: data.id } })
}

export const config: SubscriberConfig = {
  event: "order.placed",
  context: { subscriberId: "notify-order-telegram" },
}
