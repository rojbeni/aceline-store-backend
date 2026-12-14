import type { MedusaContainer, SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { STOREFRONT_MODULE } from "../modules/storefront"
import StorefrontModuleService from "../modules/storefront/service"

const PRODUCT_EVENTS = ["product.created", "product.updated", "product.deleted"]
const VARIANT_EVENTS = ["product-variant.updated"]
const OPTION_EVENTS = ["product-option.created", "product-option.updated", "product-option.deleted"]
const PRICE_EVENTS = ["price-set.updated", "price-list.updated", "price.updated"]
// Stock quantities live on inventory levels, which the inventory module emits with its own prefix
const INVENTORY_LEVEL_EVENTS = [
  "inventory.inventory-level.created",
  "inventory.inventory-level.updated",
  "inventory.inventory-level.deleted",
]
// Orders reserve stock without touching inventory levels, so available quantity changes here too
const RESERVATION_EVENTS = [
  "inventory.reservation-item.created",
  "inventory.reservation-item.updated",
  "inventory.reservation-item.deleted",
]

const ALL_PRODUCTS_TAG = "products"

const toList = (productId: string | undefined): string[] => (productId ? [productId] : [])

async function getVariantProductId(container: MedusaContainer, variantId: string): Promise<string | undefined> {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data: [variant] } = await query.graph({
    entity: "product_variant",
    fields: ["product_id"],
    filters: { id: variantId },
  })
  return variant?.product_id ?? undefined
}

async function getOptionProductId(container: MedusaContainer, optionId: string): Promise<string | undefined> {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data: [option] } = await query.graph({
    entity: "product_option",
    fields: ["product_id"],
    filters: { id: optionId },
  })
  return option?.product_id ?? undefined
}

// An inventory item can be shared by variants of several products.
// Deleted records are included so a removed level or reservation still resolves to its products.
async function getInventoryRecordProductIds(
  container: MedusaContainer,
  entity: "inventory_level" | "reservation_item",
  recordId: string
): Promise<string[]> {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data: [record] } = await query.graph({
    entity,
    fields: ["inventory_item.variants.product_id"],
    filters: { id: recordId },
    withDeleted: true,
  })
  const productIds = (record?.inventory_item?.variants ?? [])
    .map((variant) => variant?.product_id)
    .filter((productId): productId is string => !!productId)
  return [...new Set(productIds)]
}

async function getChangedProductIds(container: MedusaContainer, eventName: string, id: string): Promise<string[]> {
  if (PRODUCT_EVENTS.includes(eventName)) {
    return [id]
  }
  if (INVENTORY_LEVEL_EVENTS.includes(eventName)) {
    return getInventoryRecordProductIds(container, "inventory_level", id)
  }
  if (RESERVATION_EVENTS.includes(eventName)) {
    return getInventoryRecordProductIds(container, "reservation_item", id)
  }
  if (VARIANT_EVENTS.includes(eventName)) {
    return toList(await getVariantProductId(container, id))
  }
  if (OPTION_EVENTS.includes(eventName)) {
    return toList(await getOptionProductId(container, id))
  }
  return []
}

export default async function productChangeHandler({
  event: { name, data },
  container,
}: SubscriberArgs<{ id: string }>) {
  const productIds = await getChangedProductIds(container, name, data.id)
  const tags = [ALL_PRODUCTS_TAG, ...productIds.map((productId) => `product-${productId}`)]

  const storefront = container.resolve<StorefrontModuleService>(STOREFRONT_MODULE)
  await storefront.revalidateTags(tags)
}

export const config: SubscriberConfig = {
  event: [
    ...PRODUCT_EVENTS,
    ...VARIANT_EVENTS,
    ...OPTION_EVENTS,
    ...PRICE_EVENTS,
    ...INVENTORY_LEVEL_EVENTS,
    ...RESERVATION_EVENTS,
  ],
}
