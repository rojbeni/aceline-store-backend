import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { STOREFRONT_MODULE } from "../../../modules/storefront"
import StorefrontModuleService from "../../../modules/storefront/service"

export const getOrderUrlStep = createStep("get-order-url", async (orderId: string, { container }) => {
  const storefront = container.resolve<StorefrontModuleService>(STOREFRONT_MODULE)
  return new StepResponse(storefront.getOrderUrl(orderId))
})
