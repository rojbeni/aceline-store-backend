import { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, getTotalVariantAvailability } from "@medusajs/framework/utils"
import { PostVariant } from "../types"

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

export function listSizes(variants: PostVariant[]): string[] {
  const sizes = variants
    .map((variant) => variant.options?.find((option) => option.option?.title?.toLowerCase() === SIZE_OPTION_TITLE)?.value)
    .filter((size): size is string => !!size)
  return [...new Set(sizes)].sort((first, second) => first.localeCompare(second, undefined, { numeric: true }))
}
