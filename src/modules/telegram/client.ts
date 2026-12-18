import { MedusaError } from "@medusajs/framework/utils"
import { TelegramMessage, TelegramResponse } from "./types"

const TELEGRAM_API_URL = "https://api.telegram.org"

export class TelegramClient {
  constructor(private readonly botToken: string) {}

  async sendMessage(chatId: string, html: string): Promise<TelegramMessage> {
    return this.request<TelegramMessage>("sendMessage", { chat_id: chatId, text: html, parse_mode: "HTML" })
  }

  // The token is part of the URL, so the URL must never appear in logs or error messages
  private async request<T>(method: string, body: Record<string, unknown>): Promise<T> {
    const response = await fetch(`${TELEGRAM_API_URL}/bot${this.botToken}/${method}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })
    const json = (await response.json().catch(() => ({}))) as TelegramResponse<T>

    if (!response.ok || !json.ok || !json.result) {
      throw new MedusaError(
        MedusaError.Types.UNEXPECTED_STATE,
        `Erreur Telegram API : ${json.description ?? `échec de la requête (${response.status})`}`
      )
    }
    return json.result
  }
}
