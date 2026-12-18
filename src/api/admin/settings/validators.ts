import { z } from "zod"

// A numeric chat id (private channels are "-100…") or a public "@channel" username
const TELEGRAM_CHAT_ID_PATTERN = /^(-?\d+|@[A-Za-z0-9_]{5,})$/

export const UpdateSettingsSchema = z.object({
  telegram_chat_id: z
    .string()
    .trim()
    .refine((value) => value === "" || TELEGRAM_CHAT_ID_PATTERN.test(value), {
      message: "ID de canal Telegram invalide : utilisez un identifiant numérique (-100…) ou @nom_du_canal",
    })
    .optional(),
})

export type UpdateSettingsBody = z.infer<typeof UpdateSettingsSchema>
