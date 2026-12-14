import { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, getTotalVariantAvailability } from "@medusajs/framework/utils"
import { PostOption, PostVariant } from "../types"

const SIZE_OPTION_TITLE = "size"

const isAlwaysAvailable = (variant: PostVariant): boolean => !variant.manage_inventory || !!variant.allow_backorder

export async function selectInStockVariants(container: MedusaContainer, variants: PostVariant[]): Promise<PostVariant[]> {
  const trackedVariantIds = variants.filter((variant) => !isAlwaysAvailable(variant)).map((variant) => variant.id)
  if (trackedVariantIds.length === 0) {
    return variants
  }

  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const availability = await getTotalVariantAvailability(query, { variant_ids: trackedVariantIds })
  return variants.filter((variant) => isAlwaysAvailable(variant) || (availability[variant.id]?.availability ?? 0) > 0)
}

// Values of the product's "size" option that at least one in-stock variant uses
export function listAvailableSizes(options: PostOption[], inStockVariants: PostVariant[]): string[] {
  const sizeOption = options.find((option) => option.title.toLowerCase() === SIZE_OPTION_TITLE)
  const inStockValueIds = new Set(inStockVariants.flatMap((variant) => variant.options ?? []).map((value) => value.id))

  return (sizeOption?.values ?? [])
    .filter((sizeValue) => inStockValueIds.has(sizeValue.id))
    .map((sizeValue) => sizeValue.value)
    .sort((first, second) => first.localeCompare(second, undefined, { numeric: true }))
}
