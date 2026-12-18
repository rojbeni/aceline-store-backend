const LOCALE = "fr-FR"
const TND = "tnd"
// The storefront shows dinars as "DT", and TND has 3 decimals (millimes)
const TND_SYMBOL = "DT"
const TND_MAX_DECIMALS = 3

export function formatMoney(amount: number, currencyCode: string): string {
  if (currencyCode.toLowerCase() === TND) {
    const value = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: TND_MAX_DECIMALS }).format(amount)
    return `${value} ${TND_SYMBOL}`
  }
  return new Intl.NumberFormat(LOCALE, { style: "currency", currency: currencyCode.toUpperCase() }).format(amount)
}

export function formatOrderDate(date: Date): string {
  return date.toLocaleDateString(LOCALE, { day: "numeric", month: "long", year: "numeric" })
}
