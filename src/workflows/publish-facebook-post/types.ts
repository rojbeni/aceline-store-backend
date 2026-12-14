type Image = { url?: string | null }

export type PostPrice = {
  amount: number
  currency_code: string
}

export type PostVariant = {
  id: string
  manage_inventory?: boolean | null
  allow_backorder?: boolean | null
  prices?: PostPrice[] | null
  options?: { id: string }[] | null
}

export type PostOption = {
  title: string
  values?: { id: string; value: string }[] | null
}

export type PostProduct = {
  title: string
  description?: string | null
  handle: string
  thumbnail?: string | null
  metadata?: Record<string, unknown> | null
  images?: Image[] | null
  options?: PostOption[] | null
  variants?: PostVariant[] | null
}

export type FacebookPostContent = {
  caption: string
  imageUrls: string[]
  previousMetadata: Record<string, unknown>
}
