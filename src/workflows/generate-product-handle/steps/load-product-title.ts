import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { ContainerRegistrationKeys, MedusaError } from "@medusajs/framework/utils"

export const loadProductTitleStep = createStep(
  "load-product-title",
  async (productId: string, { container }) => {
    const query = container.resolve(ContainerRegistrationKeys.QUERY)
    const { data: [product] } = await query.graph({
      entity: "product",
      fields: ["title"],
      filters: { id: productId },
    })
    if (!product) {
      throw new MedusaError(MedusaError.Types.NOT_FOUND, `Produit introuvable : ${productId}`)
    }
    return new StepResponse(product.title)
  }
)
