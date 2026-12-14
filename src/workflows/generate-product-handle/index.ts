import { createWorkflow, transform, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { updateProductsWorkflow } from "@medusajs/medusa/core-flows"
import { loadProductTitleStep } from "./steps/load-product-title"
import { buildRandomHandle } from "./utils/build-random-handle"

type GenerateProductHandleInput = {
  productId: string
}

export const generateProductHandleWorkflow = createWorkflow(
  "generate-product-handle",
  (input: GenerateProductHandleInput) => {
    const title = loadProductTitleStep(input.productId)
    const handle = transform({ title }, ({ title }) => buildRandomHandle(title))

    // Reuses Medusa's update so the rollback and the product.updated event come for free
    const productUpdate = transform({ input, handle }, ({ input, handle }) => ({
      products: [{ id: input.productId, handle }],
    }))
    updateProductsWorkflow.runAsStep({ input: productUpdate })

    return new WorkflowResponse({ handle })
  }
)
