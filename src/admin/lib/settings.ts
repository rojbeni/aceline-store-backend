import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

export type StoreSettings = {
  telegram_chat_id?: string
}

const SETTINGS_PATH = "/admin/settings"
const SETTINGS_QUERY_KEY = ["store-settings"]

async function requestSettings(init?: RequestInit): Promise<StoreSettings> {
  const response = await fetch(SETTINGS_PATH, {
    ...init,
    credentials: "include",
    headers: { "Content-Type": "application/json" },
  })
  const body = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(body.message ?? `Erreur de la requête (${response.status})`)
  }
  return body.settings
}

export const useStoreSettings = () =>
  useQuery({ queryKey: SETTINGS_QUERY_KEY, queryFn: () => requestSettings() })

export const useUpdateStoreSettings = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (settings: StoreSettings) => requestSettings({ method: "POST", body: JSON.stringify(settings) }),
    onSuccess: (settings) => queryClient.setQueryData(SETTINGS_QUERY_KEY, settings),
  })
}
