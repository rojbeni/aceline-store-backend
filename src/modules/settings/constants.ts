export const SETTING_KEYS = {
  TELEGRAM_CHAT_ID: "telegram_chat_id",
} as const

export type SettingKey = (typeof SETTING_KEYS)[keyof typeof SETTING_KEYS]

export type SettingValues = Partial<Record<SettingKey, string>>
