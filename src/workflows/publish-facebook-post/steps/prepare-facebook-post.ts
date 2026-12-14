import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { ContainerRegistrationKeys, MedusaError } from "@medusajs/framework/utils"
import { MedusaContainer } from "@medusajs/framework/types"
import { STOREFRONT_MODULE } from "../../../modules/storefront"
import StorefrontModuleService from "../../../modules/storefront/service"
import { FacebookPostContent, PostProduct } from "../types"
import { buildCaption } from "../utils/build-caption"
import { formatPriceRange, selectVariantPrices } from "../utils/format-price"
import { selectPostImages } from "../utils/select-images"
import { listAvailableSizes, selectInStockVariants } from "../utils/variant-stock"

export type PrepareFacebookPostInput = {
  productId: string
}

const PRODUCT_FIELDS = [
  "title",
  "description",
  "handle",
  "thumbnail",
  "metadata",
  "images.url",
  "options.title",
  "options.values.id",
  "options.values.value",
  "variants.id",
  "variants.manage_inventory",
  "variants.allow_backorder",
  "variants.prices.amount",
  "variants.prices.currency_code",
  "variants.options.id",
]

async function getProduct(container: MedusaContainer, productId: string): Promise<PostProduct> {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data: [product] } = await query.graph({
    entity: "product",
    fields: PRODUCT_FIELDS,
    filters: { id: productId },
  })
  if (!product) {
    throw new MedusaError(MedusaError.Types.NOT_FOUND, `Produit introuvable : ${productId}`)
  }
  return product as PostProduct
}

async function getDefaultCurrency(container: MedusaContainer): Promise<string | undefined> {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data: [store] } = await query.graph({
    entity: "store",
    fields: ["supported_currencies.currency_code", "supported_currencies.is_default"],
  })
  const currencies = store?.supported_currencies ?? []
  return (currencies.find((currency) => currency?.is_default) ?? currencies[0])?.currency_code
}

export const prepareFacebookPostStep = createStep(
  "prepare-facebook-post",
  async ({ productId }: PrepareFacebookPostInput, { container }) => {
    const product = await getProduct(container, productId)

    const imageUrls = selectPostImages(product)
    if (imageUrls.length === 0) {
      throw new MedusaError(MedusaError.Types.INVALID_DATA, "Aucune image disponible pour publier ce produit sur Facebook.")
    }

    const variants = product.variants ?? []
    const inStockVariants = await selectInStockVariants(container, variants)
    const prices = selectVariantPrices(variants, await getDefaultCurrency(container))
    const storefront = container.resolve<StorefrontModuleService>(STOREFRONT_MODULE)

    const caption = buildCaption({
      product,
      formattedPrice: formatPriceRange(prices),
      availableSizes: listAvailableSizes(product.options ?? [], inStockVariants),
      isInStock: inStockVariants.length > 0,
      productUrl: storefront.getProductUrl(product.handle),
    })

    return new StepResponse<FacebookPostContent>({
      caption,
      imageUrls,
      previousMetadata: product.metadata ?? {},
    })
  }
)
