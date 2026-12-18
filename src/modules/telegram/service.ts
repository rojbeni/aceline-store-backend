import { MedusaError } from "@medusajs/framework/utils"
import { TelegramClient } from "./client"
import { TelegramMessage, TelegramOptions } from "./types"

export default class TelegramModuleService {
  protected client_: TelegramClient

  // Medusa only calls static validateOptions for providers, so a plain module validates
  // in its constructor, which still runs at boot
  constructor(_container: unknown, options: TelegramOptions) {
    if (!options?.botToken) {
      throw new MedusaError(MedusaError.Types.INVALID_DATA, `Telegram: option "botToken" is required`)
    }
    this.client_ = new TelegramClient(options.botToken)
  }

  async sendMessage(chatId: string, html: string): Promise<TelegramMessage> {
    return this.client_.sendMessage(chatId, html)
  }
}
