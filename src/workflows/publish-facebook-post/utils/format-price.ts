import { PostPrice, PostVariant } from "../types"

const PRICE_LOCALE = "fr-FR"

// Price in the store's default currency, or the first price if there is none
export function selectPrice(prices: PostPrice[] | null | undefined, defaultCurrency?: string): PostPrice | undefined {
  return prices?.find((price) => price.currency_code === defaultCurrency) ?? prices?.[0]
}

export function selectVariantPrices(variants: PostVariant[], defaultCurrency?: string): PostPrice[] {
  return variants
    .map((variant) => selectPrice(variant.prices, defaultCurrency))
    .filter((price): price is PostPrice => !!price)
}

export function formatPrice(price: PostPrice): string {
  return new Intl.NumberFormat(PRICE_LOCALE, {
    style: "currency",
    currency: price.currency_code.toUpperCase(),
  }).format(price.amount)
}

// Shows "à partir de" with the lowest price when variants are priced differently
export function formatPriceRange(prices: PostPrice[]): string | undefined {
  if (prices.length === 0) {
    return undefined
  }
  const lowestPrice = prices.reduce((lowest, price) => (price.amount < lowest.amount ? price : lowest))
  const hasSinglePrice = prices.every((price) => price.amount === lowestPrice.amount)
  return hasSinglePrice ? formatPrice(lowestPrice) : `à partir de ${formatPrice(lowestPrice)}`
}
