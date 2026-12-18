export type TelegramOptions = {
  botToken: string
}

// Every Bot API response has this envelope; `description` explains failures
export type TelegramResponse<T> = {
  ok: boolean
  result?: T
  description?: string
}

export type TelegramMessage = {
  message_id: number
}
