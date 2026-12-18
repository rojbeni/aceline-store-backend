import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { TELEGRAM_MODULE } from "../../../modules/telegram"
import TelegramModuleService from "../../../modules/telegram/service"

export type SendTelegramMessageInput = {
  chatId: string
  html: string
}

// A sent message is a notification, not data, so there is nothing to compensate
export const sendTelegramMessageStep = createStep(
  "send-telegram-message",
  async ({ chatId, html }: SendTelegramMessageInput, { container }) => {
    const message = await container.resolve<TelegramModuleService>(TELEGRAM_MODULE).sendMessage(chatId, html)
    return new StepResponse(message.message_id)
  }
)
