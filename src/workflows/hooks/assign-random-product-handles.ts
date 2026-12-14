import { createProductsWorkflow } from "@medusajs/medusa/core-flows"
import { StepResponse } from "@medusajs/framework/workflows-sdk"
import { Modules, toHandle } from "@medusajs/framework/utils"
import { ProductDTO } from "@medusajs/framework/types"
import { buildRandomHandle } from "../generate-product-handle/utils/build-random-handle"

type HandleChange = {
  id: string
  previousHandle: string
}

// The product module fills an empty handle with the title slug before this hook runs,
// so a handle equal to that slug means the admin left the field empty.
const hasDefaultHandle = (product: ProductDTO): boolean => product.handle === toHandle(product.title)

createProductsWorkflow.hooks.productsCreated(
  async ({ products }, { container }) => {
    const productModule = container.resolve(Modules.PRODUCT)
    const changes: HandleChange[] = []

    for (const product of products.filter(hasDefaultHandle)) {
      await productModule.updateProducts(product.id, { handle: buildRandomHandle(product.title) })
      changes.push({ id: product.id, previousHandle: product.handle })
    }

    return new StepResponse(undefined, changes)
  },
  async (changes, { container }) => {
    if (!changes?.length) {
      return
    }
    const productModule = container.resolve(Modules.PRODUCT)
    for (const { id, previousHandle } of changes) {
      await productModule.updateProducts(id, { handle: previousHandle })
    }
  }
)
