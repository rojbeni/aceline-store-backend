import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { SETTINGS_MODULE } from "../../../modules/settings"
import { SETTING_KEYS } from "../../../modules/settings/constants"
import SettingsModuleService from "../../../modules/settings/service"

// Read at run time (not from config) so a channel change in the admin applies to the next order
export const getTelegramChatIdStep = createStep("get-telegram-chat-id", async (_input: void, { container }) => {
  const settings = container.resolve<SettingsModuleService>(SETTINGS_MODULE)
  const chatId = await settings.getValue(SETTING_KEYS.TELEGRAM_CHAT_ID)

  if (!chatId) {
    container
      .resolve(ContainerRegistrationKeys.LOGGER)
      .warn("Telegram: no chat id configured in Settings > Telegram, order notification skipped")
  }
  return new StepResponse(chatId ?? null)
})
