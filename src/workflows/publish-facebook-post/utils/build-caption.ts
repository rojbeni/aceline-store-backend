import { PostProduct } from "../types"

const CAPTION_HEADER = "🔥🤩🤩🌹🌹🔥💯💯🏅🎾🎾♣️"
const CONTACT_LINE = "☎️ 21 614 007"
const DELIVERY_LINE = "🚛✅➡️ livraison disponible"

type CaptionInput = {
  product: PostProduct
  formattedPrice?: string
  availableSizes: string[]
  isInStock: boolean
  productUrl: string
}

const isPresent = (line: string | null | undefined): line is string => !!line

export function buildCaption({ product, formattedPrice, availableSizes, isInStock, productUrl }: CaptionInput): string {
  const infoLines = [
    formattedPrice ? `💰 Prix : ${formattedPrice}` : null,
    availableSizes.length > 0 ? `👟 Pointures disponibles : ${availableSizes.join(", ")}` : null,
    isInStock ? "✅ En stock" : "❌ Rupture de stock",
  ].filter(isPresent)

  return [
    CAPTION_HEADER,
    product.title,
    product.description,
    infoLines.join("\n"),
    CONTACT_LINE,
    `Découvrir ici : ${productUrl}`,
    DELIVERY_LINE,
  ]
    .filter(isPresent)
    .join("\n\n")
}
