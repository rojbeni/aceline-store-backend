import { defineRouteConfig } from "@medusajs/admin-sdk"
import { Button, Container, Heading, Input, Label, Text, toast } from "@medusajs/ui"
import { FormEvent, useState } from "react"
import { StoreSettings, useStoreSettings, useUpdateStoreSettings } from "../../../lib/settings"

const TelegramChatIdForm = ({ settings }: { settings: StoreSettings }) => {
  const [chatId, setChatId] = useState(settings.telegram_chat_id ?? "")
  const update = useUpdateStoreSettings()

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    update.mutate(
      { telegram_chat_id: chatId },
      {
        onSuccess: () => toast.success("Paramètres enregistrés"),
        onError: (error: Error) => toast.error("Erreur", { description: error.message }),
      }
    )
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-y-4 px-6 py-4">
      <div className="flex flex-col gap-y-2">
        <Label htmlFor="telegram-chat-id">ID du canal Telegram</Label>
        <Input
          id="telegram-chat-id"
          placeholder="-1001234567890 ou @mon_canal"
          value={chatId}
          onChange={(event) => setChatId(event.target.value)}
        />
        <Text size="small" className="text-ui-fg-subtle">
          Le bot doit être administrateur du canal. Laissez vide pour désactiver les notifications.
        </Text>
      </div>
      <div className="flex justify-end">
        <Button type="submit" size="small" isLoading={update.isPending}>
          Enregistrer
        </Button>
      </div>
    </form>
  )
}

const TelegramSettingsPage = () => {
  const { data: settings, isLoading, error } = useStoreSettings()

  return (
    <Container className="divide-y p-0">
      <div className="px-6 py-4">
        <Heading level="h1">Telegram</Heading>
        <Text size="small" className="text-ui-fg-subtle">
          Canal qui reçoit une notification à chaque nouvelle commande.
        </Text>
      </div>
      {isLoading && <Text className="px-6 py-4">Chargement…</Text>}
      {error && <Text className="px-6 py-4 text-ui-fg-error">{error.message}</Text>}
      {settings && <TelegramChatIdForm settings={settings} />}
    </Container>
  )
}

export const config = defineRouteConfig({
  label: "Telegram",
})

export default TelegramSettingsPage
